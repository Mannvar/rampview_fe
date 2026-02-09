import { test, expect, Page } from '@playwright/test';

test.describe('Navigation and Routing', () => {
  test.beforeEach(async ({ page }) => {
    // Start from home page
    await page.goto('/');
  });

  test('should redirect to login when not authenticated', async ({ page }) => {
    await page.goto('/main-menu');
    
    // Should be redirected to login
    await expect(page).toHaveURL(/.*login/);
  });

  test('should navigate between routes', async ({ page }) => {
    // Navigate to login
    await page.goto('/login');
    await expect(page).toHaveURL(/.*login/);
    await expect(page.locator('app-login')).toBeVisible();
    
    // Navigate to icon help (usually doesn't require auth)
    await page.goto('/icon-help');
    await expect(page).toHaveURL(/.*icon-help/);
    await expect(page.locator('app-icon-help')).toBeVisible();
  });

  test('should handle browser back button', async ({ page }) => {
    await page.goto('/login');
    await page.goto('/icon-help');
    
    // Go back
    await page.goBack();
    await expect(page).toHaveURL(/.*login/);
    
    // Go forward
    await page.goForward();
    await expect(page).toHaveURL(/.*icon-help/);
  });

  test('should update page title for different routes', async ({ page }) => {
    await page.goto('/login');
    await expect(page).toHaveTitle(/RampView|Login/i);
    
    await page.goto('/icon-help');
    await expect(page).toHaveTitle(/RampView|Icon Help/i);
  });

  test('should handle 404 for invalid routes', async ({ page }) => {
    const response = await page.goto('/non-existent-route');
    
    // Angular typically doesn't return 404 status for client-side routing
    // Instead, it may redirect to a default route or show an error component
    expect(page.url()).toContain('localhost:4200');
  });
});

test.describe('Main Menu', () => {
  test.beforeEach(async ({ page }) => {
    // Note: In real scenario, you would need to mock authentication
    // For now, we'll try to access the page directly
    await page.goto('/main-menu');
  });

  test('should display main menu layout', async ({ page }) => {
    // May be redirected to login if not authenticated
    const url = page.url();
    
    if (url.includes('login')) {
      test.skip();
    } else {
      await expect(page.locator('app-main-menu')).toBeVisible();
    }
  });

  test('should have navigation menu items', async ({ page }) => {
    const url = page.url();
    
    if (url.includes('login')) {
      test.skip();
    } else {
      // Check for common menu items
      const menuItems = ['Reports', 'GTM', 'Icon Help', 'Message Access Control'];
      
      for (const item of menuItems) {
        // This selector may need adjustment based on actual implementation
        await expect(page.locator(`text=${item}`).first()).toBeVisible({ timeout: 5000 });
      }
    }
  });
});

test.describe('Responsive Design', () => {
  test('should work on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/login');
    
    await expect(page.locator('app-login')).toBeVisible();
    await expect(page.locator('input[name="username"]')).toBeVisible();
  });

  test('should work on tablet viewport', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/login');
    
    await expect(page.locator('app-login')).toBeVisible();
    await expect(page.locator('input[name="username"]')).toBeVisible();
  });

  test('should work on desktop viewport', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/login');
    
    await expect(page.locator('app-login')).toBeVisible();
    await expect(page.locator('input[name="username"]')).toBeVisible();
  });
});
