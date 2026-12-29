const loginPage = require('../../pages/LoginPage');
const accountsOverviewPage = require('../../pages/AccountsOverviewPage');

/**
 * E2E Test Suite (POM): 10 - Logout
 *
 * Verifies user session termination and route protection after logging out using Page Objects:
 * - Clicking "Log Out" returns the user to `/index.htm` and shows the login panel
 * - Visiting a protected page (`/overview.htm`) while logged out does not expose account data
 */
describe('10 - Logout (POM)', () => {
  // Runs before each test: register and sign in a fresh user
  beforeEach(() => {
    cy.registerUniqueUser();
  });

  // Test 1: Click the Log Out link and verify redirect back to the public login page
  it('should log out successfully and return the user to the login page', () => {
    accountsOverviewPage.logoutLink.should('be.visible').click();

    // Confirm URL and login form visibility after logout
    cy.url().should('include', '/index.htm');
    loginPage.loginPanel.should('be.visible');
    loginPage.leftPanelHeading.should('contain', 'Customer Login');
    loginPage.usernameInput.should('be.visible');
    loginPage.passwordInput.should('be.visible');
  });

  // Test 2: Log out via custom command and verify protected pages cannot be accessed unauthenticated
  it('should require authentication when accessing protected pages after logout', () => {
    cy.logout();

    // Attempt to visit a protected banking page after logging out
    cy.visit('/overview.htm', { failOnStatusCode: false });

    // Unauthenticated session must not render account overview data
    accountsOverviewPage.accountTable.should('not.exist');
    loginPage.loginPanel.should('be.visible');
  });
});
