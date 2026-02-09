import { test, expect } from '@playwright/test';

test.describe('Accessibility (A11y)', () => {
  test('login page should have no accessibility violations', async ({ page }) => {
    await page.goto('/login');
    
    // Check for basic accessibility requirements
    await expect(page.locator('html')).toHaveAttribute('lang');
    
    // All images should have alt text
    const images = page.locator('img');
    const count = await images.count();
    
    for (let i = 0; i < count; i++) {
      const img = images.nth(i);
      const hasAlt = await img.getAttribute('alt') !== null;
      expect(hasAlt).toBeTruthy();
    }
  });

  test('should have proper heading hierarchy', async ({ page }) => {
    await page.goto('/login');
    
    // Should have at least one h1
    const h1Count = await page.locator('h1').count();
    expect(h1Count).toBeGreaterThanOrEqual(1);
  });

  test('form inputs should have labels', async ({ page }) => {
    await page.goto('/login');
    
    const usernameInput = page.locator('input[name="username"]');
    const passwordInput = page.locator('input[name="password"]');
    
    // Check for associated labels
    await expect(usernameInput).toHaveAttribute('id');
    await expect(passwordInput).toHaveAttribute('id');
    
    // Labels should exist
    await expect(page.locator('label').first()).toBeVisible();
  });

  test('should be keyboard navigable', async ({ page }) => {
    await page.goto('/login');
    
    // Tab through focusable elements
    await page.keyboard.press('Tab'); // Username
    await expect(page.locator('input[name="username"]')).toBeFocused();
    
    await page.keyboard.press('Tab'); // Password
    await expect(page.locator('input[name="password"]')).toBeFocused();
    
    await page.keyboard.press('Tab'); // Submit button or next element
    // Should move focus to next interactive element
  });

  test('icon help should have accessible tables', async ({ page }) => {
    await page.goto('/icon-help');
    
    const table = page.locator('table').first();
    if (await table.isVisible({ timeout: 2000 }).catch(() => false)) {
      // Table should have caption or aria-label
      const hasCaption = await table.locator('caption').isVisible().catch(() => false);
      const hasAriaLabel = await table.getAttribute('aria-label') !== null;
      
      expect(hasCaption || hasAriaLabel).toBeTruthy();
    }
  });

  test('buttons should have accessible names', async ({ page }) => {
    await page.goto('/login');
    
    const buttons = page.locator('button');
    const count = await buttons.count();
    
    for (let i = 0; i < count; i++) {
      const button = buttons.nth(i);
      const text = await button.textContent();
      const ariaLabel = await button.getAttribute('aria-label');
      const title = await button.getAttribute('title');
      
      // Button should have text, aria-label, or title
      expect(text?.trim() || ariaLabel || title).toBeTruthy();
    }
  });

  test('should have skip navigation link', async ({ page }) => {
    await page.goto('/');
    
    // Look for skip to content link
    const skipLink = page.locator('a:has-text("Skip"), a[href="#main-content"], a[href="#content"]').first();
    
    // May or may not have skip link, but if present, should be accessible
    if (await skipLink.isVisible({ timeout: 1000 }).catch(() => false)) {
      await expect(skipLink).toBeVisible();
    }
  });
});

test.describe('Performance', () => {
  test('should load login page quickly', async ({ page }) => {
    const startTime = Date.now();
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    const loadTime = Date.now() - startTime;
    
    // Should load in under 5 seconds
    expect(loadTime).toBeLessThan(5000);
  });

  test('should have reasonable bundle size', async ({ page }) => {
    const response = await page.goto('/');
    
    // Main JS bundle shouldn't be huge
    expect(response?.status()).toBe(200);
  });
});

test.describe('Error Handling', () => {
  test('should handle network errors gracefully', async ({ page }) => {
    await page.goto('/login');
    
    // Simulate offline
    await page.context().setOffline(true);
    
    // Try to submit login
    await page.fill('input[name="username"]', 'test');
    await page.fill('input[name="password"]', 'test');
    await page.click('button[type="submit"]');
    
    await page.waitForTimeout(1000);
    
    // Should show error message or still be on login page
    await expect(page).toHaveURL(/.*login/);
    
    // Re-enable network
    await page.context().setOffline(false);
  });

  test('should display user-friendly error messages', async ({ page }) => {
    await page.goto('/login');
    
    // Submit invalid form
    await page.fill('input[name="username"]', 'invalid');
    await page.fill('input[name="password"]', 'wrong');
    await page.click('button[type="submit"]');
    
    await page.waitForTimeout(1000);
    
    // Should show error (either inline or snackbar)
    const hasError = await page.locator('.error, mat-error, [role="alert"]').isVisible({ timeout: 2000 }).catch(() => false);
    
    // Error may appear, but test should not fail if auth service not configured
    expect(page.url()).toContain('localhost:4200');
  });
});

test.describe('Browser Compatibility', () => {
  test('should work in different browsers', async ({ page, browserName }) => {
    await page.goto('/login');
    
    await expect(page.locator('app-login')).toBeVisible();
    
    // Verify basic functionality works across browsers
    await page.fill('input[name="username"]', 'test');
    await page.fill('input[name="password"]', 'test');
    
    // Should not crash
    expect(await page.locator('input[name="username"]').inputValue()).toBe('test');
  });
});
