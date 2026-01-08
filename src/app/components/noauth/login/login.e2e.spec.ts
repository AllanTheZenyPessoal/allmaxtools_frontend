import { test, expect } from '@playwright/test';
import { LoginPage } from '../../../../tests/fixtures/page-objects';
import { SUPERADMIN_CREDENTIALS } from '../../../../tests/fixtures/test-data';

/**
 * E2E Tests for Login Component
 * 
 * Test scenarios:
 * 1. Login with valid superadmin credentials
 * 2. Login failure with invalid credentials
 * 3. Login page accessibility
 */

test.describe('Login Component E2E Tests', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('should display login form', async ({ page }) => {
    // Check login form elements are visible
    await expect(page.locator('#email')).toBeVisible();
    await expect(page.locator('p-password')).toBeVisible();
    await expect(page.locator('p-button[type="submit"]')).toBeVisible();
  });

  test('should have pre-filled credentials for testing', async ({ page }) => {
    // The login component has pre-filled credentials for testing
    const emailValue = await page.locator('#email').inputValue();
    expect(emailValue).toBe(SUPERADMIN_CREDENTIALS.email);
  });

  test('should login successfully with superadmin credentials', async ({ page }) => {
    // Perform login
    await loginPage.login(
      SUPERADMIN_CREDENTIALS.email,
      SUPERADMIN_CREDENTIALS.password
    );

    // Should redirect to home page
    await expect(page).toHaveURL(/\/home/, { timeout: 10000 });
  });

  test('should show error for invalid credentials', async ({ page }) => {
    // Try login with invalid credentials
    await loginPage.login('invalid@email.com', 'wrongpassword');

    // Should show error message
    await expect(page.locator('p-message')).toBeVisible({ timeout: 5000 });
    
    // Should remain on login page
    await expect(page).toHaveURL(/\/login/);
  });

  test('should redirect to home if already logged in', async ({ page }) => {
    // First, login successfully
    await loginPage.login(
      SUPERADMIN_CREDENTIALS.email,
      SUPERADMIN_CREDENTIALS.password
    );
    await expect(page).toHaveURL(/\/home/, { timeout: 10000 });

    // Try to navigate to login page again
    await page.goto('/login');
    
    // Should redirect back to home since already logged in
    await expect(page).toHaveURL(/\/home/, { timeout: 5000 });
  });
});
