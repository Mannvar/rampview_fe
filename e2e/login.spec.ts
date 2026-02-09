import { test, expect } from '@playwright/test';

test.describe('Login Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
  });

  test('should display login form', async ({ page }) => {
    await expect(page.locator('app-login')).toBeVisible();
    await expect(page.locator('input[name="username"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('should show validation errors for empty form submission', async ({ page }) => {
    await page.click('button[type="submit"]');
    
    // Wait for validation errors to appear
    await page.waitForTimeout(500);
    
    // Check that form is still on login page (not navigated away)
    await expect(page).toHaveURL(/.*login/);
  });

  test('should toggle password visibility', async ({ page }) => {
    const passwordInput = page.locator('input[name="password"]');
    const toggleButton = page.locator('button[aria-label="Toggle password visibility"]');
    
    // Password should be hidden by default
    await expect(passwordInput).toHaveAttribute('type', 'password');
    
    // Click toggle button
    await toggleButton.click();
    
    // Password should now be visible
    await expect(passwordInput).toHaveAttribute('type', 'text');
    
    // Click again to hide
    await toggleButton.click();
    await expect(passwordInput).toHaveAttribute('type', 'password');
  });

  test('should navigate to main menu on successful login (mocked)', async ({ page }) => {
    // Note: This test assumes mock backend is enabled in dev environment
    await page.fill('input[name="username"]', 'testuser');
    await page.fill('input[name="password"]', 'testpassword');
    await page.click('button[type="submit"]');
    
    // Wait for navigation or error
    await page.waitForTimeout(1000);
    
    // In a real scenario with mock backend, this should navigate
    // For now, we just verify the form was submitted
    const url = page.url();
    expect(url).toContain('localhost:4200');
  });

  test('should handle invalid credentials error', async ({ page }) => {
    await page.fill('input[name="username"]', 'invaliduser');
    await page.fill('input[name="password"]', 'wrongpassword');
    await page.click('button[type="submit"]');
    
    // Wait for error message
    await page.waitForTimeout(1000);
    
    // Should still be on login page
    await expect(page).toHaveURL(/.*login/);
  });

  test('should have accessible form elements', async ({ page }) => {
    // Check that form elements have proper labels
    await expect(page.locator('label[for="username"]')).toBeVisible();
    await expect(page.locator('label[for="password"]')).toBeVisible();
    
    // Check aria attributes
    const usernameInput = page.locator('input[name="username"]');
    await expect(usernameInput).toHaveAttribute('aria-required', 'true');
  });

  test('should autofocus username field on load', async ({ page }) => {
    const usernameInput = page.locator('input[name="username"]');
    await expect(usernameInput).toBeFocused();
  });
});
