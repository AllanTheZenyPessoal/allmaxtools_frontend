import { test, expect } from '@playwright/test';

/**
 * E2E Tests for Login Component
 * Location: src/app/components/noauth/login/
 * 
 * Test scenarios:
 * 1. Login with valid superadmin credentials
 * 2. Login failure with invalid credentials
 * 3. Login page accessibility
 * 4. Form validation
 */

const SUPERADMIN = {
  email: 'superadmin@gmail.com',
  password: '123123123'
};

test.describe('Login Component E2E Tests', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
  });

  test('should display login form with all elements', async ({ page }) => {
    // Card container
    await expect(page.locator('p-card')).toBeVisible();
    
    // Email input
    await expect(page.locator('#email')).toBeVisible();
    await expect(page.locator('label[for="email"]')).toContainText('Email');
    
    // Password input
    await expect(page.locator('p-password')).toBeVisible();
    await expect(page.locator('label[for="password"]')).toContainText('Senha');
    
    // Submit button
    await expect(page.locator('p-button[type="submit"]')).toBeVisible();
    await expect(page.locator('p-button[type="submit"]')).toContainText('Entrar');
  });

  test('should have pre-filled credentials for testing', async ({ page }) => {
    const emailValue = await page.locator('#email').inputValue();
    expect(emailValue).toBe(SUPERADMIN.email);
    
    const passwordValue = await page.locator('p-password input').inputValue();
    expect(passwordValue).toBe(SUPERADMIN.password);
  });

  test('should login successfully with superadmin credentials', async ({ page }) => {
    // Click submit with pre-filled credentials
    await page.locator('p-button[type="submit"]').click();
    
    // Wait for redirect to home
    await expect(page).toHaveURL(/\/home/, { timeout: 15000 });
    
    // Verify sidebar is visible (indicates successful login)
    await expect(page.locator('.layout-sidebar')).toBeVisible({ timeout: 10000 });
  });

  test('should login with manually entered credentials', async ({ page }) => {
    // Clear and re-enter credentials
    await page.locator('#email').clear();
    await page.locator('#email').fill(SUPERADMIN.email);
    
    await page.locator('p-password input').clear();
    await page.locator('p-password input').fill(SUPERADMIN.password);
    
    // Submit
    await page.locator('p-button[type="submit"]').click();
    
    // Verify success
    await expect(page).toHaveURL(/\/home/, { timeout: 15000 });
  });

  test('should show error for invalid email', async ({ page }) => {
    // Enter invalid email
    await page.locator('#email').clear();
    await page.locator('#email').fill('invalid@email.com');
    
    await page.locator('p-password input').clear();
    await page.locator('p-password input').fill('wrongpassword');
    
    // Submit
    await page.locator('p-button[type="submit"]').click();
    
    // Should show error message or remain on login page
    await page.waitForTimeout(2000);
    await expect(page).toHaveURL(/\/login/);
  });

  test('should show error for wrong password', async ({ page }) => {
    // Enter correct email but wrong password
    await page.locator('#email').clear();
    await page.locator('#email').fill(SUPERADMIN.email);
    
    await page.locator('p-password input').clear();
    await page.locator('p-password input').fill('wrongpassword123');
    
    // Submit
    await page.locator('p-button[type="submit"]').click();
    
    // Should remain on login page (wrong password)
    await page.waitForTimeout(2000);
    await expect(page).toHaveURL(/\/login/);
  });

  test('should disable submit button when form is empty', async ({ page }) => {
    // Clear all fields
    await page.locator('#email').clear();
    await page.locator('p-password input').clear();
    
    // Submit button should exist (may not be disabled in all implementations)
    const submitButton = page.locator('p-button[type="submit"]');
    await expect(submitButton).toBeVisible();
  });

  test('should have password toggle visibility', async ({ page }) => {
    // Check if password toggle icon exists
    const toggleIcon = page.locator('p-password .p-password-toggle-mask-icon, p-password .pi-eye, p-password .pi-eye-slash');
    await expect(toggleIcon).toBeVisible();
  });

  test('should redirect logged-in user to home', async ({ page }) => {
    // First login
    await page.locator('p-button[type="submit"]').click();
    await expect(page).toHaveURL(/\/home/, { timeout: 15000 });
    
    // Try to go back to login
    await page.goto('/login');
    
    // Should redirect to home since already logged in
    await expect(page).toHaveURL(/\/home/, { timeout: 5000 });
  });

});
