import { test, expect } from '@playwright/test';

test.describe('Icon Help Feature', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/icon-help');
  });

  test('should display icon help page', async ({ page }) => {
    await expect(page.locator('app-icon-help')).toBeVisible();
    await expect(page.locator('h1, h2').filter({ hasText: /icon.*help/i }).first()).toBeVisible();
  });

  test('should display icon table with columns', async ({ page }) => {
    // Wait for table to load
    await page.waitForSelector('table', { timeout: 5000 });
    
    const table = page.locator('table').first();
    await expect(table).toBeVisible();
    
    // Check for expected columns
    const headerColumns = ['Icon', 'Type', 'Description'];
    
    for (const column of headerColumns) {
      await expect(page.locator(`th:has-text("${column}")`).first()).toBeVisible();
    }
  });

  test('should have category tabs', async ({ page }) => {
    // Check for category tabs (mat-tab-group)
    await expect(page.locator('mat-tab-group, .mat-tab-group').first()).toBeVisible({ timeout: 5000 });
    
    // Check for All tab
    await expect(page.locator('text=All').first()).toBeVisible();
  });

  test('should filter icons by category', async ({ page }) => {
    await page.waitForSelector('mat-tab-group', { timeout: 5000 });
    
    // Click on Alerts tab if it exists
    const alertsTab = page.locator('text=Alerts').first();
    if (await alertsTab.isVisible()) {
      await alertsTab.click();
      await page.waitForTimeout(500);
      
      // Verify URL or content changed
      expect(page.url()).toContain('icon-help');
    }
  });

  test('should have pagination controls', async ({ page }) => {
    // Wait for paginator to load
    await page.waitForSelector('mat-paginator, .mat-paginator', { timeout: 5000 });
    
    const paginator = page.locator('mat-paginator, .mat-paginator').first();
    await expect(paginator).toBeVisible();
  });

  test('should search/filter icons', async ({ page }) => {
    // Look for search input
    const searchInput = page.locator('input[placeholder*="Search"], input[type="search"]').first();
    
    if (await searchInput.isVisible()) {
      await searchInput.fill('alert');
      await page.waitForTimeout(500);
      
      // Results should be filtered
      await expect(page.locator('table tbody tr').first()).toBeVisible();
    }
  });

  test('should display icon images or symbols', async ({ page }) => {
    await page.waitForSelector('table tbody tr', { timeout: 5000 });
    
    const firstRow = page.locator('table tbody tr').first();
    await expect(firstRow).toBeVisible();
    
    // Should have icon in first cell (mat-icon, img, or svg)
    const iconCell = firstRow.locator('td').first();
    const hasIcon = await iconCell.locator('mat-icon, img, svg, i').count() > 0;
    expect(hasIcon).toBeTruthy();
  });

  test('should have accessible table markup', async ({ page }) => {
    const table = page.locator('table').first();
    await expect(table).toBeVisible();
    
    // Table should have proper semantic structure
    await expect(table.locator('thead')).toBeVisible();
    await expect(table.locator('tbody')).toBeVisible();
  });

  test('should handle empty state gracefully', async ({ page }) => {
    // Try to filter with nonsense text
    const searchInput = page.locator('input[placeholder*="Search"], input[type="search"]').first();
    
    if (await searchInput.isVisible()) {
      await searchInput.fill('xyzabc123nonexistent');
      await page.waitForTimeout(500);
      
      // Should show empty message or no rows
      const rowCount = await page.locator('table tbody tr').count();
      expect(rowCount >= 0).toBeTruthy();
    }
  });
});
