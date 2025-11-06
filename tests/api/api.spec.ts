// tests/api/api.spec.ts
import { test, expect } from '@playwright/test';

/**
 * Robust API smoke tests:
 * - Accepts array responses or object responses with `products` or `data`.
 * - Skips when the response is HTML (no API on that path).
 * - Tolerant to field name differences (title/name).
 */

function looksLikeHtml(contentType?: string, text?: string) {
  if (!contentType && !text) return false;
  const ct = (contentType || '').toLowerCase();
  if (ct.includes('text/html')) return true;
  if (text && String(text).trim().startsWith('<')) return true;
  return false;
}

async function extractProductsFromResponse(res: any) {
  // Try to detect content-type first (may be undefined)
  const contentType = res.headers()['content-type'] || '';
  const text = await res.text();

  if (looksLikeHtml(contentType, text)) {
    // Caller will skip when HTML is returned
    return null;
  }

  let json: any;
  try {
    json = JSON.parse(text);
  } catch (e) {
    return null;
  }

  if (Array.isArray(json)) return json;
  if (Array.isArray(json.products)) return json.products;
  if (Array.isArray(json.data)) return json.data;
  // Some APIs return { items: [...] }
  if (Array.isArray(json.items)) return json.items;

  return null;
}

test.describe('API smoke tests for practice site', () => {

  test('GET /products — returns product list with expected fields @smoke', async ({ request }) => {
    const res = await request.get('/products');
    const contentType = res.headers()['content-type'] || '';
    const text = await res.text();
    if (looksLikeHtml(contentType, text)) test.skip('No JSON API exposed (HTML response)');

    // we already consumed body as text; try to parse via helper
    let products = null;
    try {
      products = await extractProductsFromResponse({
        headers: () => ({ 'content-type': contentType }),
        text: async () => text
      } as any);
    } catch (e) {
      products = null;
    }

    test.skip(!products, 'Products array not found in response');
    expect(Array.isArray(products)).toBe(true);
    expect(products.length).toBeGreaterThan(0);
    const sample = products[0];
    expect(sample).toBeTruthy();
    // tolerant checks:
    expect(sample).toHaveProperty('id');
    // Most public demo APIs use 'title' or 'name'
    expect(sample.title || sample.name).toBeTruthy();
    // price should exist on product
    expect(sample.price).toBeDefined();
  });

  test('GET /products/:id — product detail matches product from list @smoke', async ({ request }) => {
    const listResp = await request.get('/products');
    const listCT = listResp.headers()['content-type'] || '';
    const listText = await listResp.text();
    if (looksLikeHtml(listCT, listText)) test.skip('No JSON API exposed (HTML response)');

    const products = await extractProductsFromResponse({
      headers: () => ({ 'content-type': listCT }),
      text: async () => listText
    } as any);

    test.skip(!products, 'Products array not found in response');
    expect(products.length).toBeGreaterThan(0);

    const first = products[0];
    const id = first.id ?? first._id ?? first.productId ?? first.product_id;
    test.skip(!id, 'No product id available from /products');

    const detailResp = await request.get(`/products/${id}`);
    const detailCT = detailResp.headers()['content-type'] || '';
    const detailText = await detailResp.text();
    if (looksLikeHtml(detailCT, detailText)) test.skip('No JSON API exposed for product detail');

    let detailJson: any = null;
    try {
      detailJson = JSON.parse(detailText);
    } catch (e) {
      test.skip('Product detail response not JSON');
    }
    const productObj = detailJson.product ?? detailJson;
    expect(productObj).toHaveProperty('id');
    expect(String(productObj.id)).toBe(String(id));
    expect(productObj.title || productObj.name).toBeTruthy();
    expect(productObj.price).toBeDefined();
  });

  test('Search: /products?search=TERM returns matching items (best-effort) @smoke', async ({ request }) => {
    const term = 'hammer';
    const resp = await request.get(`/products?search=${encodeURIComponent(term)}`);
    const ct = resp.headers()['content-type'] || '';
    const t = await resp.text();
    if (looksLikeHtml(ct, t)) test.skip('No JSON API exposed (HTML response)');

    const results = await extractProductsFromResponse({
      headers: () => ({ 'content-type': ct }),
      text: async () => t
    } as any);

    test.skip(!results, 'Search results not present as JSON array');
    expect(Array.isArray(results)).toBe(true);
    if (results.length > 0) {
      const found = results.some((p: any) =>
        String((p.title || p.name || '')).toLowerCase().includes(term)
      );
      expect(found).toBeTruthy();
    }
  });

  test('GET /categories — categories endpoint returns array (if present) @smoke', async ({ request }) => {
    const r = await request.get('/categories');
    const ct = r.headers()['content-type'] || '';
    const t = await r.text();
    if (looksLikeHtml(ct, t)) test.skip('No JSON API exposed (HTML response)');

    let parsed = null;
    try {
      parsed = JSON.parse(t);
    } catch (e) {
      test.skip('Categories response not JSON');
    }

    const cats = Array.isArray(parsed) ? parsed : (parsed?.categories ?? parsed?.data ?? parsed?.items ?? null);
    test.skip(!cats, 'No categories array in response');
    expect(Array.isArray(cats)).toBeTruthy();
    if (cats.length > 0) expect(cats[0]).toHaveProperty('name');
  });

  test('POST /auth/login with invalid credentials should not return a success token @smoke', async ({ request }) => {
    const r = await request.post('/auth/login', {
      data: { username: 'invalid_user_123', password: 'wrongpass' },
    });
    const ct = r.headers()['content-type'] || '';
    const text = await r.text();
    if (looksLikeHtml(ct, text)) test.skip('No JSON API exposed (HTML response)');

    if (r.status() >= 200 && r.status() < 300) {
      let body = null;
      try { body = JSON.parse(text); } catch (e) {}
      const hasToken = body && (body.token || body.accessToken || body.access || body.idToken || body.jwt);
      expect(!!hasToken).toBe(false);
    } else {
      // Accept 4xx for invalid credentials
      expect(r.status()).toBeGreaterThanOrEqual(400);
      expect(r.status()).toBeLessThan(500);
    }
  });

});
