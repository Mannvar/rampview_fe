import { Page } from '@playwright/test';

/**
 * Helper functions for E2E tests
 */

/**
 * Mock login helper - simulates authentication
 * Note: This requires mock backend to be enabled
 */
export async function mockLogin(page: Page, username: string = 'testuser', password: string = 'testpass') {
  await page.goto('/login');
  await page.fill('input[name="username"]', username);
  await page.fill('input[name="password"]', password);
  await page.click('button[type="submit"]');
  
  // Wait for navigation or error
  await page.waitForTimeout(1000);
}

/**
 * Wait for Angular to be ready
 */
export async function waitForAngular(page: Page) {
  await page.evaluate(() => {
    return new Promise<void>((resolve) => {
      if (typeof (window as any).getAllAngularTestabilities === 'function') {
        const testabilities = (window as any).getAllAngularTestabilities();
        if (testabilities && testabilities.length > 0) {
          testabilities[0].whenStable(() => resolve());
        } else {
          resolve();
        }
      } else {
        resolve();
      }
    });
  });
}

/**
 * Check if element is visible with retry logic
 */
export async function isElementVisible(page: Page, selector: string, timeout: number = 2000): Promise<boolean> {
  try {
    await page.waitForSelector(selector, { state: 'visible', timeout });
    return true;
  } catch {
    return false;
  }
}

/**
 * Fill form field by label text
 */
export async function fillByLabel(page: Page, labelText: string, value: string) {
  const label = page.locator(`label:has-text("${labelText}")`);
  const forAttr = await label.getAttribute('for');
  
  if (forAttr) {
    await page.fill(`#${forAttr}`, value);
  } else {
    // Try to find input within label
    await label.locator('input, textarea, select').fill(value);
  }
}

/**
 * Click button by accessible name
 */
export async function clickButton(page: Page, buttonText: string) {
  const button = page.locator(`button:has-text("${buttonText}"), input[type="button"][value="${buttonText}"], input[type="submit"][value="${buttonText}"]`).first();
  await button.click();
}

/**
 * Wait for table to load data
 */
export async function waitForTableData(page: Page, timeout: number = 5000) {
  await page.waitForSelector('table tbody tr, mat-table mat-row', { timeout });
  await waitForAngular(page);
}

/**
 * Get table row count
 */
export async function getTableRowCount(page: Page): Promise<number> {
  const rows = page.locator('table tbody tr, mat-table mat-row');
  return await rows.count();
}

/**
 * Select mat-select option by text
 */
export async function selectMatOption(page: Page, selectLabel: string, optionText: string) {
  // Click the mat-select
  const select = page.locator(`mat-select[aria-label="${selectLabel}"], mat-form-field:has-text("${selectLabel}") mat-select`).first();
  await select.click();
  
  // Wait for options panel
  await page.waitForSelector('mat-option, .mat-option');
  
  // Click the option
  const option = page.locator(`mat-option:has-text("${optionText}")`).first();
  await option.click();
}

/**
 * Get snackbar/toast message text
 */
export async function getSnackbarText(page: Page): Promise<string | null> {
  const snackbar = page.locator('mat-snack-bar-container, simple-snack-bar, .mat-snack-bar-container').first();
  
  if (await snackbar.isVisible({ timeout: 2000 }).catch(() => false)) {
    return await snackbar.textContent();
  }
  
  return null;
}

/**
 * Wait for loading spinner to disappear
 */
export async function waitForLoading(page: Page, timeout: number = 10000) {
  const spinner = page.locator('mat-spinner, mat-progress-spinner, .spinner, .loading');
  
  if (await spinner.isVisible({ timeout: 1000 }).catch(() => false)) {
    await spinner.waitFor({ state: 'hidden', timeout });
  }
}

/**
 * Take screenshot with name
 */
export async function takeScreenshot(page: Page, name: string) {
  await page.screenshot({ path: `test-results/screenshots/${name}.png`, fullPage: true });
}

/**
 * Check for console errors
 */
export async function getConsoleErrors(page: Page): Promise<string[]> {
  const errors: string[] = [];
  
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push(msg.text());
    }
  });
  
  return errors;
}

/**
 * Mock API response
 */
export async function mockApiResponse(page: Page, url: string, response: any) {
  await page.route(url, (route) => {
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(response),
    });
  });
}

/**
 * Navigate and wait for page to be ready
 */
export async function navigateTo(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
  await waitForAngular(page);
}
