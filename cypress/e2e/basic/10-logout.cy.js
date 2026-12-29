/**
 * E2E Test Suite: 10 - Logout
 *
 * Verifies user session termination and access protection after logging out:
 * - Clicking "Log Out" returns the user to `/index.htm` and shows the login panel
 * - Visiting a protected page (`/overview.htm`) while logged out does not expose account data
 */
describe('10 - Logout', () => {
  // Runs before each test: register and sign in a fresh user
  beforeEach(() => {
    cy.registerUniqueUser();
  });

  // Test 1: Click the Log Out link and verify redirect back to the public login page
  it('should log out successfully and return the user to the login page', () => {
    cy.get('#leftPanel a[href*="logout.htm"]').should('be.visible').click();

    // Confirm URL and login form visibility after logout
    cy.url().should('include', '/index.htm');
    cy.get('#loginPanel').should('be.visible');
    cy.get('#leftPanel h2').should('contain', 'Customer Login');
    cy.get('form[name="login"] input[name="username"]').should('be.visible');
    cy.get('form[name="login"] input[name="password"]').should('be.visible');
  });

  // Test 2: Log out via custom command and verify protected banking pages cannot be accessed
  it('should require authentication when accessing protected pages after logout', () => {
    cy.logout();

    // Attempt to visit a protected banking page after logging out (allow non-2xx status if redirected/denied)
    cy.visit('/overview.htm', { failOnStatusCode: false });

    // Unauthenticated session should not display account overview data
    cy.get('#accountTable').should('not.exist');
    cy.get('#loginPanel').should('be.visible');
  });
});
