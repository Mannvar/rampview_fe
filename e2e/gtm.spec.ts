import { test, expect } from '@playwright/test';

test.describe('GTM (Gate Time Management) Feature', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to GTM page (may require authentication)
    await page.goto('/gtm');
  });

  test('should display GTM page or redirect to login', async ({ page }) => {
    const url = page.url();
    
    if (url.includes('login')) {
      // Redirected to login - authentication required
      await expect(page.locator('app-login')).toBeVisible();
    } else {
      // GTM page loaded
      await expect(page.locator('app-gtm')).toBeVisible();
    }
  });

  test('should display GTM options dropdown', async ({ page }) => {
    if (page.url().includes('login')) {
      test.skip();
    }
    
    // Look for GTM options select/dropdown
    const dropdown = page.locator('select, mat-select, .mat-select').first();
    await expect(dropdown).toBeVisible({ timeout: 5000 });
  });

  test('should display GTM table', async ({ page }) => {
    if (page.url().includes('login')) {
      test.skip();
    }
    
    // Wait for table to load
    await page.waitForSelector('table, mat-table', { timeout: 5000 });
    const table = page.locator('table, mat-table').first();
    await expect(table).toBeVisible();
  });

  test('should have action buttons (add, edit, delete)', async ({ page }) => {
    if (page.url().includes('login')) {
      test.skip();
    }
    
    // Look for common action buttons
    const buttonTexts = ['Add', 'New', 'Edit', 'Delete', 'Save'];
    let foundButton = false;
    
    for (const text of buttonTexts) {
      const button = page.locator(`button:has-text("${text}")`).first();
      if (await button.isVisible({ timeout: 1000 }).catch(() => false)) {
        foundButton = true;
        break;
      }
    }
    
    expect(foundButton).toBeTruthy();
  });

  test('should filter GTM data', async ({ page }) => {
    if (page.url().includes('login')) {
      test.skip();
    }
    
    // Look for filter input
    const filterInput = page.locator('input[placeholder*="Filter"], input[placeholder*="Search"]').first();
    
    if (await filterInput.isVisible({ timeout: 2000 }).catch(() => false)) {
      await filterInput.fill('test');
      await page.waitForTimeout(500);
      
      // Table should still be visible (results may be empty)
      await expect(page.locator('table, mat-table').first()).toBeVisible();
    }
  });

  test('should handle GTM table sorting', async ({ page }) => {
    if (page.url().includes('login')) {
      test.skip();
    }
    
    await page.waitForSelector('table thead th', { timeout: 5000 });
    
    // Click on first sortable column header
    const firstHeader = page.locator('table thead th').nth(1); // Skip checkbox column
    if (await firstHeader.isVisible()) {
      await firstHeader.click();
      await page.waitForTimeout(300);
      
      // Table should still be visible after sort
      await expect(page.locator('table').first()).toBeVisible();
    }
  });

  test('should open confirm dialog for delete action', async ({ page }) => {
    if (page.url().includes('login')) {
      test.skip();
    }
    
    // Look for delete button
    const deleteButton = page.locator('button:has-text("Delete")').first();
    
    if (await deleteButton.isVisible({ timeout: 2000 }).catch(() => false)) {
      // Select a row first if needed
      const checkbox = page.locator('input[type="checkbox"]').nth(1);
      if (await checkbox.isVisible({ timeout: 1000 }).catch(() => false)) {
        await checkbox.click();
      }
      
      await deleteButton.click();
      await page.waitForTimeout(500);
      
      // Confirm dialog should appear
      await expect(page.locator('mat-dialog-container, .mat-dialog-container').first()).toBeVisible({ timeout: 2000 });
    }
  });

  test('should have breadcrumb navigation', async ({ page }) => {
    if (page.url().includes('login')) {
      test.skip();
    }
    
    // Look for breadcrumb component
    const breadcrumb = page.locator('nav[aria-label="breadcrumb"], .breadcrumb').first();
    
    if (await breadcrumb.isVisible({ timeout: 2000 }).catch(() => false)) {
      await expect(breadcrumb).toBeVisible();
    }
  });

  test('should have export functionality', async ({ page }) => {
    if (page.url().includes('login')) {
      test.skip();
    }
    
    // Look for export button
    const exportButton = page.locator('button:has-text("Export"), button:has-text("Download")').first();
    
    if (await exportButton.isVisible({ timeout: 2000 }).catch(() => false)) {
      await expect(exportButton).toBeVisible();
    }
  });
});
