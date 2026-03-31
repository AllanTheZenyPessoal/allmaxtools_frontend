import { Page, expect } from '@playwright/test';

/**
 * Page Object Model for Welcome Page + Login Dialog
 */
export class LoginPage {
  constructor(private page: Page) {}

  // Selectors
  private navbarLoginBtn = '[data-testid="navbar-login-btn"]';
  private heroCTABtn = '[data-testid="hero-cta-btn"]';
  private emailInput = '#email';
  private passwordInput = 'p-password input';
  private submitButton = 'p-button[type="submit"]';
  private errorMessage = 'p-message';
  private loginDialog = 'p-dialog';

  async goto() {
    await this.page.goto('/');
    await this.page.waitForLoadState('networkidle');
  }

  async openLoginDialog() {
    await this.page.locator(this.navbarLoginBtn).click();
    await this.page.locator(this.loginDialog).waitFor({ state: 'visible' });
  }

  async login(email: string, password: string) {
    await this.openLoginDialog();
    
    // Clear and fill email
    await this.page.locator(this.emailInput).clear();
    await this.page.locator(this.emailInput).fill(email);
    
    // Clear and fill password
    await this.page.locator(this.passwordInput).clear();
    await this.page.locator(this.passwordInput).fill(password);
    
    // Click submit
    await this.page.locator(this.submitButton).click();
    
    // Wait for navigation or error
    await this.page.waitForTimeout(2000);
  }

  async loginWithPreFilled() {
    await this.openLoginDialog();
    await this.page.locator(this.submitButton).click();
    await this.page.waitForTimeout(2000);
  }

  async expectLoginSuccess() {
    await expect(this.page).toHaveURL(/\/home/);
  }

  async expectLoginError() {
    await expect(this.page.locator(this.errorMessage)).toBeVisible();
  }

  async isLoggedIn(): Promise<boolean> {
    try {
      await this.page.waitForURL(/\/home/, { timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * Page Object Model for Navigation
 */
export class NavPage {
  constructor(private page: Page) {}

  // Selectors
  private sidebar = '.layout-sidebar';
  private menuItem = (label: string) => `.sidebar-menu-custom >> text="${label}"`;
  private profileMenu = '.profile-menu';
  private logoutButton = 'text=Sair';

  async navigateTo(menuLabel: string) {
    // Wait for sidebar to be visible
    await this.page.locator(this.sidebar).waitFor({ state: 'visible' });
    
    // Click on menu item
    await this.page.locator(this.menuItem(menuLabel)).click();
    await this.page.waitForLoadState('networkidle');
  }

  async navigateToUserManagement() {
    await this.page.goto('/user-management');
    await this.page.waitForLoadState('networkidle');
  }

  async navigateToSalesOrder() {
    await this.page.goto('/sales-order');
    await this.page.waitForLoadState('networkidle');
  }

  async navigateToSalesList() {
    await this.page.goto('/sales-list');
    await this.page.waitForLoadState('networkidle');
  }

  async logout() {
    // Click on user profile section
    await this.page.locator('.cursor-pointer').first().click();
    
    // Wait for profile menu
    await this.page.waitForTimeout(500);
    
    // Click logout
    await this.page.locator(this.logoutButton).click();
    
    // Wait for redirect to welcome page
    await this.page.waitForURL(/^\/($|\?)/);
  }
}

/**
 * Page Object Model for User Management
 */
export class UserManagementPage {
  constructor(private page: Page) {}

  // Selectors
  private userTable = 'p-table';
  private editButton = (username: string) => `tr:has-text("${username}") >> p-button[icon="pi pi-pencil"]`;
  private userRow = (username: string) => `tr:has-text("${username}")`;

  async waitForLoad() {
    await this.page.locator(this.userTable).waitFor({ state: 'visible' });
    await this.page.waitForLoadState('networkidle');
  }

  async editUser(username: string) {
    await this.page.locator(this.editButton(username)).click();
    await this.page.waitForLoadState('networkidle');
  }

  async userExists(username: string): Promise<boolean> {
    try {
      await this.page.locator(this.userRow(username)).waitFor({ state: 'visible', timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * Page Object Model for User Profile/Edit
 */
export class ProfilePage {
  constructor(private page: Page) {}

  // Selectors
  private usernameInput = '#username';
  private emailInput = '#email';
  private phoneInput = '#phone';
  private saveButton = 'p-button:has-text("Salvar")';
  private toast = 'p-toast';

  async waitForLoad() {
    await this.page.locator(this.usernameInput).waitFor({ state: 'visible' });
    await this.page.waitForLoadState('networkidle');
  }

  async fillProfile(data: { username?: string; email?: string; phone?: string }) {
    if (data.username) {
      await this.page.locator(this.usernameInput).clear();
      await this.page.locator(this.usernameInput).fill(data.username);
    }
    if (data.email) {
      await this.page.locator(this.emailInput).clear();
      await this.page.locator(this.emailInput).fill(data.email);
    }
    if (data.phone) {
      await this.page.locator(this.phoneInput).clear();
      await this.page.locator(this.phoneInput).fill(data.phone);
    }
  }

  async save() {
    await this.page.locator(this.saveButton).click();
    await this.page.waitForTimeout(1000);
  }

  async expectSaveSuccess() {
    await expect(this.page.locator(this.toast)).toContainText(/sucesso|atualizado/i);
  }
}

/**
 * Page Object Model for Sales Order
 */
export class SalesOrderPage {
  constructor(private page: Page) {}

  // Selectors
  private formContainer = '.sales-order-container';
  private businessPartnerInput = '#id_business_partner input';
  private branchInput = '#id_company_branch input';
  private deliveryDateInput = '#data_entrega input';
  private paymentMethodInput = '#id_company_payment_method input';
  private observationInput = '#observation';
  private addItemButton = 'p-button:has-text("Adicionar Item")';
  private productInput = (rowIndex: number) => `p-table tbody tr:nth-child(${rowIndex + 1}) p-autocomplete input`;
  private quantityInput = (rowIndex: number) => `p-table tbody tr:nth-child(${rowIndex + 1}) p-inputnumber:first-of-type input`;
  private submitButton = 'p-button[type="submit"]:has-text("Salvar")';
  private toast = 'p-toast';

  async waitForLoad() {
    await this.page.locator(this.formContainer).waitFor({ state: 'visible' });
    await this.page.waitForLoadState('networkidle');
  }

  async selectBusinessPartner(searchTerm: string) {
    await this.page.locator(this.businessPartnerInput).fill(searchTerm);
    await this.page.waitForTimeout(500);
    // Select first suggestion
    await this.page.locator('.p-autocomplete-panel .p-autocomplete-item').first().click();
    await this.page.waitForTimeout(300);
  }

  async selectBranch(searchTerm: string) {
    await this.page.locator(this.branchInput).fill(searchTerm);
    await this.page.waitForTimeout(500);
    await this.page.locator('.p-autocomplete-panel .p-autocomplete-item').first().click();
    await this.page.waitForTimeout(300);
  }

  async selectPaymentMethod(searchTerm: string) {
    await this.page.locator(this.paymentMethodInput).fill(searchTerm);
    await this.page.waitForTimeout(500);
    await this.page.locator('.p-autocomplete-panel .p-autocomplete-item').first().click();
    await this.page.waitForTimeout(300);
  }

  async addProduct(rowIndex: number, searchTerm: string, quantity: number = 1) {
    // If not first row, add new item
    if (rowIndex > 0) {
      await this.page.locator(this.addItemButton).click();
      await this.page.waitForTimeout(300);
    }

    // Select product
    await this.page.locator(this.productInput(rowIndex)).fill(searchTerm);
    await this.page.waitForTimeout(500);
    await this.page.locator('.p-autocomplete-panel .p-autocomplete-item').first().click();
    await this.page.waitForTimeout(300);

    // Set quantity if different from 1
    if (quantity > 1) {
      await this.page.locator(this.quantityInput(rowIndex)).fill(quantity.toString());
    }
  }

  async fillObservation(text: string) {
    await this.page.locator(this.observationInput).fill(text);
  }

  async submit() {
    await this.page.locator(this.submitButton).click();
    await this.page.waitForTimeout(2000);
  }

  async expectSaveSuccess() {
    await expect(this.page.locator(this.toast)).toContainText(/sucesso|criado|salvo/i);
  }
}

/**
 * Page Object Model for Sales List
 */
export class SalesListPage {
  constructor(private page: Page) {}

  // Selectors
  private listContainer = '.sales-list-container';
  private dateRangeInput = 'p-calendar[selectionMode="range"] input';
  private businessPartnerDropdown = 'p-dropdown:has(label:text("Parceiro"))';
  private filterButton = 'p-button:has-text("Filtrar")';
  private clearButton = 'p-button:has-text("Limpar")';
  private newOrderButton = 'p-button:has-text("Novo Pedido")';
  private tableRows = 'p-table tbody tr';
  private emptyMessage = 'text=Nenhum pedido encontrado';

  async waitForLoad() {
    await this.page.locator(this.listContainer).waitFor({ state: 'visible' });
    await this.page.waitForLoadState('networkidle');
  }

  async setDateFilter(startDate: string, endDate: string) {
    await this.page.locator(this.dateRangeInput).click();
    await this.page.waitForTimeout(300);
    
    // Select start date by clicking on calendar
    // This is simplified - may need adjustment based on actual calendar implementation
    await this.page.locator(this.dateRangeInput).fill(`${startDate} - ${endDate}`);
    await this.page.keyboard.press('Escape');
  }

  async selectBusinessPartnerFilter(partnerName: string) {
    await this.page.locator('p-dropdown').first().click();
    await this.page.waitForTimeout(300);
    await this.page.locator(`.p-dropdown-item:has-text("${partnerName}")`).click();
  }

  async applyFilters() {
    await this.page.locator(this.filterButton).click();
    await this.page.waitForTimeout(1000);
  }

  async clearFilters() {
    await this.page.locator(this.clearButton).click();
    await this.page.waitForTimeout(500);
  }

  async clickNewOrder() {
    await this.page.locator(this.newOrderButton).click();
    await this.page.waitForURL(/\/sales-order/);
  }

  async getOrderCount(): Promise<number> {
    try {
      const rows = await this.page.locator(this.tableRows).count();
      return rows;
    } catch {
      return 0;
    }
  }

  async hasOrders(): Promise<boolean> {
    const count = await this.getOrderCount();
    return count > 0;
  }
}
