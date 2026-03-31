import { test, expect } from '@playwright/test';

/**
 * E2E Tests for Welcome Page + Login Dialog
 * Location: src/app/components/noauth/login/
 * 
 * Test scenarios:
 * 1. Welcome page displays correctly
 * 2. Login dialog opens and works
 * 3. Login with valid superadmin credentials
 * 4. Login failure with invalid credentials
 * 5. Form validation
 */

const SUPERADMIN = {
  email: 'superadmin@gmail.com',
  password: '123123123'
};

test.describe('Welcome Page & Login Dialog E2E Tests', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('should display welcome page with navbar and hero', async ({ page }) => {
    // Navbar elements
    await expect(page.locator('.welcome-navbar')).toBeVisible();
    await expect(page.locator('.brand-name')).toContainText('AllMaxTools');
    await expect(page.locator('[data-testid="navbar-login-btn"]')).toBeVisible();
    
    // Hero section
    await expect(page.locator('.hero-title')).toBeVisible();
    await expect(page.locator('[data-testid="hero-cta-btn"]')).toBeVisible();
    
    // Features section
    await expect(page.locator('.feature-card')).toHaveCount(3);
  });

  test('should open login dialog from navbar button', async ({ page }) => {
    await page.locator('[data-testid="navbar-login-btn"]').click();
    
    // Dialog should be visible
    await expect(page.locator('p-dialog')).toBeVisible();
    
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

  test('should open login dialog from hero CTA button', async ({ page }) => {
    await page.locator('[data-testid="hero-cta-btn"]').click();
    await expect(page.locator('p-dialog')).toBeVisible();
    await expect(page.locator('#email')).toBeVisible();
  });

  test('should have pre-filled credentials for testing', async ({ page }) => {
    await page.locator('[data-testid="navbar-login-btn"]').click();
    await expect(page.locator('p-dialog')).toBeVisible();
    
    const emailValue = await page.locator('#email').inputValue();
    expect(emailValue).toBe(SUPERADMIN.email);
    
    const passwordValue = await page.locator('p-password input').inputValue();
    expect(passwordValue).toBe(SUPERADMIN.password);
  });

  test('should login successfully with superadmin credentials', async ({ page }) => {
    // Open dialog
    await page.locator('[data-testid="navbar-login-btn"]').click();
    await expect(page.locator('p-dialog')).toBeVisible();
    
    // Click submit with pre-filled credentials
    await page.locator('p-button[type="submit"]').click();
    
    // Wait for redirect to home
    await expect(page).toHaveURL(/\/home/, { timeout: 15000 });
    
    // Verify sidebar is visible (indicates successful login)
    await expect(page.locator('.layout-sidebar')).toBeVisible({ timeout: 10000 });
  });

  test('should login with manually entered credentials', async ({ page }) => {
    // Open dialog
    await page.locator('[data-testid="navbar-login-btn"]').click();
    await expect(page.locator('p-dialog')).toBeVisible();
    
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

  test('should show error for invalid credentials', async ({ page }) => {
    // Open dialog
    await page.locator('[data-testid="navbar-login-btn"]').click();
    await expect(page.locator('p-dialog')).toBeVisible();
    
    // Enter invalid credentials
    await page.locator('#email').clear();
    await page.locator('#email').fill('invalid@email.com');
    
    await page.locator('p-password input').clear();
    await page.locator('p-password input').fill('wrongpassword');
    
    // Submit
    await page.locator('p-button[type="submit"]').click();
    
    // Should stay on page with dialog open
    await page.waitForTimeout(2000);
    await expect(page).toHaveURL(/^\/$|\/\?/);
  });

  test('should show error for wrong password', async ({ page }) => {
    // Open dialog  
    await page.locator('[data-testid="navbar-login-btn"]').click();
    await expect(page.locator('p-dialog')).toBeVisible();
    
    // Enter correct email but wrong password
    await page.locator('#email').clear();
    await page.locator('#email').fill(SUPERADMIN.email);
    
    await page.locator('p-password input').clear();
    await page.locator('p-password input').fill('wrongpassword123');
    
    // Submit
    await page.locator('p-button[type="submit"]').click();
    
    // Should remain on welcome page
    await page.waitForTimeout(2000);
    await expect(page).toHaveURL(/^\/$|\/\?/);
  });

  test('should have password toggle visibility', async ({ page }) => {
    // Open dialog
    await page.locator('[data-testid="navbar-login-btn"]').click();
    await expect(page.locator('p-dialog')).toBeVisible();
    
    // Check if password toggle icon exists
    const toggleIcon = page.locator('p-password .p-password-toggle-mask-icon, p-password .pi-eye, p-password .pi-eye-slash');
    await expect(toggleIcon).toBeVisible();
  });

  test('should redirect logged-in user to home', async ({ page }) => {
    // First login via dialog
    await page.locator('[data-testid="navbar-login-btn"]').click();
    await page.locator('p-button[type="submit"]').click();
    await expect(page).toHaveURL(/\/home/, { timeout: 15000 });
    
    // Try to go back to welcome page
    await page.goto('/');
    
    // Should redirect to home since already logged in
    await expect(page).toHaveURL(/\/home/, { timeout: 5000 });
  });

  test('should auto-open login dialog with ?login=true query param', async ({ page }) => {
    await page.goto('/?login=true');
    await page.waitForLoadState('networkidle');
    
    // Dialog should be visible automatically
    await expect(page.locator('p-dialog')).toBeVisible();
    await expect(page.locator('#email')).toBeVisible();
  });

});
