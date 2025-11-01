import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test('should display login form', async ({ page }) => {
    await page.goto('/auth');

    await expect(page.getByRole('heading', { name: /aces platform login/i })).toBeVisible();
    await expect(page.getByLabelText(/email address/i)).toBeVisible();
    await expect(page.getByLabelText(/password/i)).toBeVisible();
    await expect(page.getByTestId('login-submit')).toBeVisible();
  });

  test('should show error for empty fields', async ({ page }) => {
    await page.goto('/auth');

    await page.getByTestId('login-submit').click();

    await expect(page.getByRole('alert')).toContainText('Email and password are required');
  });

  test('should show error for invalid email', async ({ page }) => {
    await page.goto('/auth');

    await page.getByLabelText(/email address/i).fill('invalid-email');
    await page.getByLabelText(/password/i).fill('password123');
    await page.getByTestId('login-submit').click();

    await expect(page.getByRole('alert')).toContainText('Please enter a valid email address');
  });

  test('should successfully log in with valid credentials', async ({ page }) => {
    await page.goto('/auth');

    await page.getByLabelText(/email address/i).fill('test@example.com');
    await page.getByLabelText(/password/i).fill('password123');
    await page.getByTestId('login-submit').click();

    await expect(page.getByRole('status')).toContainText('You are now logged in!');
  });

  test('should have links to other pages', async ({ page }) => {
    await page.goto('/auth');

    await expect(page.getByRole('link', { name: /register for an event/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /become a volunteer/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /contact support/i })).toBeVisible();
  });
});
