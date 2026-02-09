# RampView Event Viewer - E2E Testing Guide

## Overview

This directory contains end-to-end (E2E) tests for the RampView Event Viewer application using Playwright.

## Test Structure

```
e2e/
├── accessibility.spec.ts    # Accessibility and A11y tests
├── gtm.spec.ts              # GTM (Gate Time Management) tests
├── icon-help.spec.ts        # Icon Help feature tests
├── login.spec.ts            # Login and authentication tests
├── navigation.spec.ts       # Navigation and routing tests
├── reports.spec.ts          # Reports module tests
├── helpers.ts               # Test helper functions
└── README.md                # This file
```

## Running Tests

### Run all E2E tests
```bash
npm run e2e
```

### Run tests in headed mode (see browser)
```bash
npm run e2e:headed
```

### Run specific test file
```bash
npx playwright test e2e/login.spec.ts
```

### Run tests in debug mode
```bash
npm run e2e:debug
```

### Run tests in specific browser
```bash
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
```

### Run tests in CI mode
```bash
npm run e2e:ci
```

## Test Coverage

### 1. Login Tests (login.spec.ts)
- ✅ Display login form
- ✅ Form validation
- ✅ Password visibility toggle
- ✅ Login submission
- ✅ Error handling
- ✅ Accessibility

### 2. Navigation Tests (navigation.spec.ts)
- ✅ Authentication redirects
- ✅ Route navigation
- ✅ Browser back/forward
- ✅ Page titles
- ✅ Main menu access
- ✅ Responsive design (mobile, tablet, desktop)

### 3. Icon Help Tests (icon-help.spec.ts)
- ✅ Page display
- ✅ Icon table with columns
- ✅ Category tabs
- ✅ Category filtering
- ✅ Pagination
- ✅ Search/filter functionality
- ✅ Icon display
- ✅ Table accessibility

### 4. GTM Tests (gtm.spec.ts)
- ✅ Page display
- ✅ Options dropdown
- ✅ Data table
- ✅ Action buttons (add, edit, delete)
- ✅ Data filtering
- ✅ Table sorting
- ✅ Confirm dialogs
- ✅ Breadcrumb navigation
- ✅ Export functionality

### 5. Reports Tests (reports.spec.ts)
- ✅ Reports page display
- ✅ Report navigation menu
- ✅ Alert Query report
- ✅ Search/filter criteria
- ✅ Date range picker
- ✅ Results table
- ✅ Export options
- ✅ Callsign Conflicts report
- ✅ Data export (CSV)

### 6. Accessibility Tests (accessibility.spec.ts)
- ✅ No A11y violations
- ✅ Heading hierarchy
- ✅ Form labels
- ✅ Keyboard navigation
- ✅ Accessible tables
- ✅ Button names
- ✅ Skip navigation
- ✅ Performance
- ✅ Error handling
- ✅ Browser compatibility

## Test Helpers

The `helpers.ts` file provides utility functions:

```typescript
import { mockLogin, waitForAngular, fillByLabel, clickButton } from './helpers';

// Mock authentication
await mockLogin(page);

// Wait for Angular to stabilize
await waitForAngular(page);

// Fill form by label
await fillByLabel(page, 'Username', 'testuser');

// Click button by text
await clickButton(page, 'Submit');
```

## Configuration

### playwright.config.ts

Key configuration options:

- **Test Directory**: `./e2e`
- **Base URL**: `http://localhost:4200`
- **Browsers**: Chromium, Firefox, WebKit, Mobile Chrome, Mobile Safari
- **Reporters**: HTML, JSON, JUnit, List
- **Retries**: 2 on CI, 0 locally
- **Screenshots**: On failure only
- **Videos**: Retained on failure
- **Parallel Execution**: Enabled (except CI)

### Web Server

Tests automatically start the dev server before running:

```json
{
  "webServer": {
    "command": "npm start",
    "url": "http://localhost:4200",
    "reuseExistingServer": true,
    "timeout": 120000
  }
}
```

## Best Practices

### 1. Use Data Test IDs

Prefer data-testid attributes for reliable selectors:

```html
<button data-testid="submit-button">Submit</button>
```

```typescript
await page.locator('[data-testid="submit-button"]').click();
```

### 2. Wait for Elements Properly

Use Playwright's auto-waiting features:

```typescript
await page.click('button'); // Waits for element automatically
await expect(page.locator('div')).toBeVisible(); // Waits until visible
```

### 3. Handle Authentication

For tests requiring authentication, use the mock login helper:

```typescript
import { mockLogin } from './helpers';

test.beforeEach(async ({ page }) => {
  await mockLogin(page);
});
```

### 4. Isolate Tests

Each test should be independent:

```typescript
test.beforeEach(async ({ page }) => {
  // Reset state before each test
  await page.goto('/');
});
```

### 5. Test User Journeys

Focus on critical user flows:

```typescript
test('complete flight search journey', async ({ page }) => {
  await mockLogin(page);
  await page.goto('/reports/alert-query');
  await page.fill('[name="station"]', 'MEM');
  await page.click('[data-testid="search-button"]');
  await expect(page.locator('table')).toBeVisible();
});
```

## Debugging

### View Test Report

After running tests:

```bash
npx playwright show-report
```

### Debug Specific Test

```bash
npx playwright test --debug e2e/login.spec.ts
```

### Use Playwright Inspector

```bash
PWDEBUG=1 npx playwright test
```

### View Traces

For failed tests, view traces:

```bash
npx playwright show-trace test-results/trace.zip
```

## CI/CD Integration

### GitHub Actions Example

```yaml
name: E2E Tests
on: [push, pull_request]

jobs:
  e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '16'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Install Playwright browsers
        run: npx playwright install --with-deps
      
      - name: Run E2E tests
        run: npm run e2e:ci
      
      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v3
        with:
          name: playwright-report
          path: playwright-report/
```

## Troubleshooting

### Tests Timing Out

Increase timeout in `playwright.config.ts`:

```typescript
use: {
  actionTimeout: 15000,
  navigationTimeout: 45000,
}
```

### Flaky Tests

Add explicit waits or increase retries:

```typescript
test.describe.configure({ retries: 3 });
```

### Browser Not Launching

Reinstall browsers:

```bash
npx playwright install --force
```

### Mock Backend Issues

Ensure mock backend is enabled in `environment.ts`:

```typescript
features: {
  enableMockBackend: true
}
```

## Coverage Goals

- **Total Tests**: 50+ tests
- **Critical Paths**: 100% coverage
- **Accessibility**: WCAG 2.1 AA compliance
- **Browser Coverage**: Chrome, Firefox, Safari
- **Mobile Coverage**: iOS Safari, Android Chrome

## Contributing

When adding new E2E tests:

1. Follow existing test structure
2. Use descriptive test names
3. Add helper functions for reusable logic
4. Include accessibility checks
5. Test on multiple browsers
6. Document any special setup requirements

## Resources

- [Playwright Documentation](https://playwright.dev/)
- [Best Practices](https://playwright.dev/docs/best-practices)
- [Test Selectors](https://playwright.dev/docs/selectors)
- [Debugging Guide](https://playwright.dev/docs/debug)
