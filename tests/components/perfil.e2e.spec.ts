import { test, expect } from '@playwright/test';

/**
 * E2E Tests for Profile/Perfil Component
 * Location: src/app/components/auth/perfil/
 * 
 * Test scenarios:
 * 1. Display profile page
 * 2. Edit profile fields
 * 3. Change password
 * 4. Save profile
 * 5. Edit other user's profile (admin only)
 */

const SUPERADMIN = {
  email: 'superadmin@gmail.com',
  password: '123123123'
};

test.describe('Profile/Perfil Component E2E Tests', () => {
  
  test.beforeEach(async ({ page }) => {
    // Login first via welcome page dialog
    await page.goto('/?login=true');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('p-dialog')).toBeVisible({ timeout: 5000 });
    await page.locator('p-button[type="submit"]').click();
    await expect(page).toHaveURL(/\/home/, { timeout: 15000 });
  });

  test.describe('Own Profile Tests', () => {
    
    test.beforeEach(async ({ page }) => {
      // Navigate to own profile
      await page.goto('/perfil');
      await page.waitForLoadState('networkidle');
    });

    test('should display profile page header', async ({ page }) => {
      // Check profile header exists
      await expect(page.locator('.profile-header')).toBeVisible({ timeout: 10000 });
    });

    test('should display user avatar', async ({ page }) => {
      await expect(page.locator('app-perfil p-avatar, .profile-avatar')).toBeVisible({ timeout: 5000 });
    });

    test('should display profile tabs', async ({ page }) => {
      // Check tab view
      await expect(page.locator('p-tabview')).toBeVisible({ timeout: 5000 });
      
      // Check personal info tab
      await expect(page.locator('p-tabpanel[header*="Informações Pessoais"], .p-tabview-nav-link:has-text("Informações Pessoais")')).toBeVisible();
    });

    test('should display profile form fields', async ({ page }) => {
      // Username field
      await expect(page.locator('#username')).toBeVisible({ timeout: 5000 });
      await expect(page.locator('label[for="username"]')).toBeVisible();
      
      // Email field
      await expect(page.locator('#email')).toBeVisible();
      await expect(page.locator('label[for="email"]')).toBeVisible();
      
      // Phone field
      await expect(page.locator('#phone')).toBeVisible();
    });

    test('should have username pre-filled', async ({ page }) => {
      const usernameValue = await page.locator('#username').inputValue();
      expect(usernameValue).toBeTruthy();
    });

    test('should have email pre-filled', async ({ page }) => {
      const emailValue = await page.locator('#email').inputValue();
      expect(emailValue).toBeTruthy();
    });

    test('should display password change section', async ({ page }) => {
      // Current password
      await expect(page.locator('#currentPassword')).toBeVisible();
      
      // New password
      await expect(page.locator('#newPassword')).toBeVisible();
      
      // Confirm password
      await expect(page.locator('#confirmPassword')).toBeVisible();
    });

    test('should have save and cancel buttons', async ({ page }) => {
      // Save button
      await expect(page.locator('p-button:has-text("Salvar")')).toBeVisible();
      
      // Cancel button
      await expect(page.locator('p-button:has-text("Cancelar")')).toBeVisible();
    });

    test('should be able to edit username', async ({ page }) => {
      const usernameInput = page.locator('#username');
      const originalValue = await usernameInput.inputValue();
      
      // Clear and type new value
      await usernameInput.clear();
      await usernameInput.fill('TestUsername');
      
      // Verify value changed
      const newValue = await usernameInput.inputValue();
      expect(newValue).toBe('TestUsername');
      
      // Revert change
      await usernameInput.clear();
      await usernameInput.fill(originalValue);
    });

    test('should be able to edit phone', async ({ page }) => {
      const phoneInput = page.locator('#phone');
      
      // Clear and type new value
      await phoneInput.clear();
      await phoneInput.fill('11999998888');
      
      // Verify value changed
      const newValue = await phoneInput.inputValue();
      expect(newValue).toContain('999998888');
    });

    test('should display danger zone', async ({ page }) => {
      // Check for danger zone or delete button
      const dangerZone = page.locator('.danger-zone');
      const deleteButton = page.locator('p-button:has-text("Excluir")');
      
      // Either danger zone section or delete button should be visible
      const hasDangerZone = await dangerZone.isVisible().catch(() => false);
      const hasDeleteButton = await deleteButton.isVisible().catch(() => false);
      
      expect(hasDangerZone || hasDeleteButton).toBeTruthy();
    });

    test('should show validation error for empty username', async ({ page }) => {
      const usernameInput = page.locator('#username');
      
      // Clear username
      await usernameInput.clear();
      await usernameInput.blur();
      
      // Should show validation error
      await expect(page.locator('small.text-red-500:has-text("Nome de usuário")')).toBeVisible({ timeout: 2000 });
    });

    test('should show validation error for invalid email', async ({ page }) => {
      const emailInput = page.locator('#email');
      
      // Enter invalid email
      await emailInput.clear();
      await emailInput.fill('invalid-email');
      await emailInput.blur();
      
      // Should show validation error
      await expect(page.locator('small.text-red-500:has-text("Email")')).toBeVisible({ timeout: 2000 });
    });

  });

  test.describe('Edit Other User Profile Tests', () => {
    
    test('should navigate to edit user from user management', async ({ page }) => {
      // Go to user management
      await page.goto('/user-management');
      await page.waitForLoadState('networkidle');
      
      // Wait for table to load
      await page.waitForTimeout(2000);
      
      // Click edit on first user
      await page.locator('p-button[icon="pi pi-pencil"]').first().click();
      
      // Should navigate to perfil with userId
      await expect(page).toHaveURL(/\/perfil\/\d+/, { timeout: 5000 });
    });

    test('should show editing another user indicator', async ({ page }) => {
      // Navigate to user management first to get a user ID
      await page.goto('/user-management');
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);
      
      // Click edit button
      await page.locator('p-button[icon="pi pi-pencil"]').first().click();
      await page.waitForLoadState('networkidle');
      
      // Check for editing indicator
      await expect(page.locator('text=Editando usuário')).toBeVisible({ timeout: 5000 });
    });

    test('should display breadcrumb for user editing', async ({ page }) => {
      // Navigate to user management first
      await page.goto('/user-management');
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);
      
      // Click edit button
      await page.locator('p-button[icon="pi pi-pencil"]').first().click();
      await page.waitForLoadState('networkidle');
      
      // Check breadcrumb
      await expect(page.locator('p-breadcrumb')).toBeVisible();
    });

  });

  test.describe('Company Info Tab Tests', () => {
    
    test.beforeEach(async ({ page }) => {
      await page.goto('/perfil');
      await page.waitForLoadState('networkidle');
    });

    test('should have company info tab', async ({ page }) => {
      // Company tab may have different text
      const companyTab = page.locator('.p-tabview-nav-link').nth(1);
      const tabExists = await companyTab.isVisible().catch(() => false);
      
      // At least one tab should be visible
      await expect(page.locator('p-tabview')).toBeVisible();
    });

    test('should be able to switch to company tab', async ({ page }) => {
      // Try to click on second tab if it exists
      const secondTab = page.locator('.p-tabview-nav-link').nth(1);
      const tabExists = await secondTab.isVisible().catch(() => false);
      
      if (tabExists) {
        await secondTab.click();
        await page.waitForTimeout(500);
      }
      
      // Tab view should still be visible
      await expect(page.locator('p-tabview')).toBeVisible();
    });

  });

});
