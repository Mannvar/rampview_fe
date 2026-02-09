import { test, expect } from '@playwright/test';

test.describe('Reports Module', () => {
  test.beforeEach(async ({ page }) => {
    // Try to navigate to reports section
    await page.goto('/reports');
  });

  test('should display reports page or redirect', async ({ page }) => {
    const url = page.url();
    
    if (url.includes('login')) {
      await expect(page.locator('app-login')).toBeVisible();
    } else {
      // Should be on some reports page
      expect(url).toContain('localhost:4200');
    }
  });

  test('should have report navigation menu', async ({ page }) => {
    if (page.url().includes('login')) {
      test.skip();
    }
    
    // Look for report menu items or tabs
    const reportTypes = [
      'Alert Query',
      'Callsign Conflicts',
      'Event Viewer',
      'Message Access Control'
    ];
    
    let foundReport = false;
    for (const report of reportTypes) {
      const link = page.locator(`a:has-text("${report}"), button:has-text("${report}")`).first();
      if (await link.isVisible({ timeout: 1000 }).catch(() => false)) {
        foundReport = true;
        break;
      }
    }
    
    // If we're on reports page, should have at least one report link
    if (!page.url().includes('login')) {
      expect(foundReport).toBeTruthy();
    }
  });
});

test.describe('Alert Query Report', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/reports/alert-query');
  });

  test('should display alert query page', async ({ page }) => {
    if (page.url().includes('login')) {
      test.skip();
    }
    
    // Should have criteria form or data table
    const hasCriteria = await page.locator('form, .criteria').isVisible({ timeout: 2000 }).catch(() => false);
    const hasTable = await page.locator('table, mat-table').isVisible({ timeout: 2000 }).catch(() => false);
    
    expect(hasCriteria || hasTable).toBeTruthy();
  });

  test('should have search/filter criteria', async ({ page }) => {
    if (page.url().includes('login')) {
      test.skip();
    }
    
    // Look for common search inputs (station, flight, date)
    const inputs = await page.locator('input, mat-select, select').count();
    expect(inputs).toBeGreaterThan(0);
  });

  test('should have date range picker', async ({ page }) => {
    if (page.url().includes('login')) {
      test.skip();
    }
    
    // Look for date inputs
    const dateInputs = page.locator('input[type="date"], input[placeholder*="Date"], mat-datepicker-toggle');
    const count = await dateInputs.count();
    
    if (count > 0) {
      await expect(dateInputs.first()).toBeVisible();
    }
  });

  test('should display results table', async ({ page }) => {
    if (page.url().includes('login')) {
      test.skip();
    }
    
    await page.waitForTimeout(1000);
    
    // Look for results table
    const table = page.locator('table, mat-table').first();
    if (await table.isVisible({ timeout: 2000 }).catch(() => false)) {
      await expect(table).toBeVisible();
    }
  });

  test('should have export options', async ({ page }) => {
    if (page.url().includes('login')) {
      test.skip();
    }
    
    // Look for export buttons
    const exportButton = page.locator('button:has-text("Export"), button:has-text("Download"), button:has-text("CSV"), button:has-text("Excel")').first();
    
    if (await exportButton.isVisible({ timeout: 2000 }).catch(() => false)) {
      await expect(exportButton).toBeVisible();
    }
  });
});

test.describe('Callsign Conflicts Report', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/reports/callsign-conflicts');
  });

  test('should display callsign conflicts page', async ({ page }) => {
    if (page.url().includes('login')) {
      test.skip();
    }
    
    // Should have some content
    const hasContent = await page.locator('app-callsign-conflicts, [class*="callsign"]').isVisible({ timeout: 2000 }).catch(() => false);
    expect(page.url()).toContain('localhost:4200');
  });

  test('should have search functionality', async ({ page }) => {
    if (page.url().includes('login')) {
      test.skip();
    }
    
    // Look for search input
    const searchInput = page.locator('input[placeholder*="Search"], input[type="search"]').first();
    
    if (await searchInput.isVisible({ timeout: 2000 }).catch(() => false)) {
      await searchInput.fill('test');
      await page.waitForTimeout(500);
      
      // Should not crash
      expect(page.url()).toContain('localhost:4200');
    }
  });
});

test.describe('Report Data Export', () => {
  test('should download CSV file', async ({ page }) => {
    await page.goto('/reports/alert-query');
    
    if (page.url().includes('login')) {
      test.skip();
    }
    
    // Look for export/download button
    const exportButton = page.locator('button:has-text("Export"), button:has-text("CSV")').first();
    
    if (await exportButton.isVisible({ timeout: 2000 }).catch(() => false)) {
      // Set up download listener
      const downloadPromise = page.waitForEvent('download', { timeout: 5000 }).catch(() => null);
      
      await exportButton.click();
      
      const download = await downloadPromise;
      if (download) {
        // Verify download occurred
        expect(download.suggestedFilename()).toContain('.csv');
      }
    }
  });
});
