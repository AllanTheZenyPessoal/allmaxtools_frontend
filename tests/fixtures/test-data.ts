/**
 * Test Data for E2E Tests
 */

// Superadmin credentials (from login.component.ts defaults)
export const SUPERADMIN_CREDENTIALS = {
  email: 'superadmin@gmail.com',
  password: '123123123'
};

// Test users to be created during tests
export const TEST_USER_1 = {
  username: 'TestUser_E2E_1',
  email: 'testuser1_e2e@example.com',
  password: 'Test@123456',
  role: 'admin'
};

export const TEST_USER_2 = {
  username: 'TestUser_E2E_2',
  email: 'testuser2_e2e@example.com',
  password: 'Test@654321',
  role: 'user'
};

// Edited user data
export const EDITED_USER_1 = {
  username: 'TestUser_E2E_1_Edited',
  email: 'testuser1_e2e_edited@example.com',
  phone: '11999999999'
};

export const EDITED_USER_2 = {
  username: 'TestUser_E2E_2_Edited',
  email: 'testuser2_e2e_edited@example.com',
  phone: '11888888888'
};

// Sales order test data
export const TEST_SALES_ORDER = {
  businessPartner: 'Empresa', // Will search for this
  branch: 'Matriz',
  paymentMethod: 'Boleto',
  observation: 'Pedido de teste E2E - Playwright'
};

// Filter test data
export const FILTER_TEST_DATA = {
  dateRange: {
    start: new Date(new Date().setDate(new Date().getDate() - 30)),
    end: new Date()
  }
};
