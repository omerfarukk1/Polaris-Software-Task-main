# Practice Software Testing - Test Automation

Automated E2E tests for [Practice Software Testing](https://practicesoftwaretesting.com/) using Playwright + TypeScript.

## 🚀 Quick Start

### Install Dependencies
npm install
npx playwright install chromium
```

### Run Tests
```bash
npm test                          # Run all tests
SITE_VERSION=buggy npm test       # Run against buggy site
npx playwright test --ui          # Interactive mode
npx playwright show-report        # View results
```

## 📁 Project Structure

```
├── pages/                  # Page Object Models
│   ├── homePage.ts
│   ├── productsPage.ts
│   ├── cardPage.ts
│   └── loginPage.ts
├── tests/
│   ├── positiveTestCases/  # UI tests
│   └── api/                # API tests
├── utils/
│   └── constant.ts         # Test data
└── playwright.config.ts
```

## ✅ Test Coverage

**Status: 16/16 Tests Passing (100%)**

### UI Tests (11)
- ✅ View products list
- ✅ View product details
- ✅ Search products
- ✅ Filter by category
- ✅ User login
- ✅ Add to cart
- ✅ Update cart quantities
- ✅ Checkout process
- ✅ View order history

### API Tests (5)
- ✅ Get products
- ✅ Product details
- ✅ Search API
- ✅ Categories
- ✅ Auth validation

## 🔧 Configuration

Tests can run against two environments:

| Environment | URL | Command |
|-------------|-----|---------|
| **Production** | https://practicesoftwaretesting.com | `npm test` |
| **Buggy** | https://with-bugs.practicesoftwaretesting.com | `SITE_VERSION=buggy npm test` |

## 🐛 Known Bugs (Buggy Environment)

| Issue | Impact | Status |
|-------|--------|--------|
| Home button redirects to Contact page | Critical - Blocks most flows | ❌ |
| Category filters missing | High | ❌ |
| Search fails for some products | High | ❌ |
| Incomplete product listings | Medium | ❌ |

## 📝 Test Data

```typescript
// Login credentials
Email: admin@practicesoftwaretesting.com
Password: welcome01

// Test product
Product: M4 Nuts

// Billing address
Street: 10 Downing Street
City: London
Country: United Kingdom
```

## 🛠️ Troubleshooting

**Browsers not installed?**
```bash
npx playwright install chromium
```

**Tests timing out?**
```bash
npx playwright test --timeout=60000
```

**Need debug mode?**
```bash
npx playwright test --debug
```

## 📊 Reports

After test execution:
- HTML report: `npx playwright show-report`
- Screenshots: `test-results/` folder
- Videos: Available for failed tests
- Traces: Use `npx playwright show-trace <trace-file>`

## 👤 Author

**Omer Karacam*
- GitHub: [@omerfarukk1](https://github.com/omerfarukk1)
- Framework: Playwright + TypeScript
- Date: October 2025