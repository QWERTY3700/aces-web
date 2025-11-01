import { test, expect } from '@playwright/test';

test.describe('Homepage', () => {
  test('should display welcome message', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: /welcome to aces platform/i })).toBeVisible();
    await expect(page.getByText(/advanced customer engagement suite/i)).toBeVisible();
  });

  test('should have correct page title', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle(/aces/i);
  });

  test('should be responsive', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');

    const heading = page.getByRole('heading', { name: /welcome to aces platform/i });
    await expect(heading).toBeVisible();
  });
});
