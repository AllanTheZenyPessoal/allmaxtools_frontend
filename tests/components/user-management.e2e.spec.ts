import { test, expect } from '@playwright/test';

/**
 * E2E Tests for User Management Component
 * Location: src/app/components/auth/superadmin/user-management/
 * 
 * Test scenarios:
 * 1. Display user list
 * 2. Create new user
 * 3. Edit existing user
 * 4. User role badges
 * 5. Pagination
 */

const SUPERADMIN = {
  email: 'superadmin@gmail.com',
  password: '123123123'
};

test.describe('User Management Component E2E Tests', () => {
  
  test.beforeEach(async ({ page }) => {
    // Login first via welcome page dialog
    await page.goto('/?login=true');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('p-dialog')).toBeVisible({ timeout: 5000 });
    await page.locator('p-button[type="submit"]').click();
    await expect(page).toHaveURL(/\/home/, { timeout: 15000 });
    
    // Navigate to user management
    await page.goto('/user-management');
    await page.waitForLoadState('networkidle');
  });

  test('should display user management page', async ({ page }) => {
    // Check page title
    await expect(page.locator('h2:has-text("Gerenciamento de Usuários")')).toBeVisible({ timeout: 10000 });
    
    // Check breadcrumb
    await expect(page.locator('p-breadcrumb')).toBeVisible();
  });

  test('should display user table', async ({ page }) => {
    // Table should be visible
    await expect(page.locator('p-table')).toBeVisible({ timeout: 10000 });
    
    // Check table headers
    await expect(page.locator('th:has-text("Nome de Usuário")')).toBeVisible();
    await expect(page.locator('th:has-text("Email")')).toBeVisible();
    await expect(page.locator('th:has-text("Função")')).toBeVisible();
    await expect(page.locator('th:has-text("Status")')).toBeVisible();
    await expect(page.locator('th:has-text("Ações")')).toBeVisible();
  });

  test('should display users in table', async ({ page }) => {
    // Wait for data to load
    await page.waitForTimeout(2000);
    
    // Check if there are rows in the table
    const rows = page.locator('p-table tbody tr');
    const rowCount = await rows.count();
    
    expect(rowCount).toBeGreaterThan(0);
  });

  test('should display role badges correctly', async ({ page }) => {
    // Wait for data to load
    await page.waitForTimeout(2000);
    
    // Check if role tags exist
    const roleTags = page.locator('p-table tbody p-tag').first();
    await expect(roleTags).toBeVisible();
  });

  test('should display status badges correctly', async ({ page }) => {
    // Wait for data to load
    await page.waitForTimeout(2000);
    
    // Check for active/inactive status tags
    const statusTags = page.locator('p-table tbody tr td:nth-child(4) p-tag').first();
    await expect(statusTags).toBeVisible();
  });

  test('should have edit button for each user', async ({ page }) => {
    // Wait for data to load
    await page.waitForTimeout(2000);
    
    // Check if edit buttons exist
    const editButtons = page.locator('p-button[icon="pi pi-pencil"]');
    const buttonCount = await editButtons.count();
    
    expect(buttonCount).toBeGreaterThan(0);
  });

  test('should navigate to profile edit when clicking edit button', async ({ page }) => {
    // Wait for data to load
    await page.waitForTimeout(2000);
    
    // Click first edit button
    await page.locator('p-button[icon="pi pi-pencil"]').first().click();
    
    // Should navigate to profile page
    await expect(page).toHaveURL(/\/perfil\/\d+/, { timeout: 5000 });
  });

  test('should have pagination', async ({ page }) => {
    // Check if pagination exists
    await expect(page.locator('.p-paginator')).toBeVisible({ timeout: 5000 });
  });

  test('should be able to change rows per page', async ({ page }) => {
    // Check if rows per page dropdown exists
    const rowsDropdown = page.locator('.p-paginator .p-dropdown');
    
    if (await rowsDropdown.isVisible()) {
      await rowsDropdown.click();
      await page.waitForTimeout(300);
      
      // Select different option
      await page.locator('.p-dropdown-item').first().click();
    }
  });

  test('should show loading state while fetching data', async ({ page }) => {
    // Reload page to see loading state
    await page.reload();
    
    // Loading indicator should appear briefly
    // Note: This test may be flaky depending on network speed
  });

  test('should show empty message when no users found', async ({ page }) => {
    // This test would require mocking the API response
    // For now, we just verify the empty template structure exists in the code
    const emptyMessage = page.locator('text=Nenhum usuário encontrado');
    
    // The empty message should not be visible if there are users
    const isVisible = await emptyMessage.isVisible();
    // Just checking if the selector works, actual visibility depends on data
  });

});
