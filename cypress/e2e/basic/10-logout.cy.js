describe('10 - Logout', () => {
  beforeEach(() => {
    cy.registerUniqueUser();
  });

  it('should log out successfully and return the user to the login page', () => {
    cy.get('#leftPanel a[href*="logout.htm"]').should('be.visible').click();

    cy.url().should('include', '/index.htm');
    cy.get('#loginPanel').should('be.visible');
    cy.get('#leftPanel h2').should('contain', 'Customer Login');
    cy.get('form[name="login"] input[name="username"]').should('be.visible');
    cy.get('form[name="login"] input[name="password"]').should('be.visible');
  });

  it('should require authentication when accessing protected pages after logout', () => {
    cy.logout();

    // Attempt to visit a protected banking page after logging out
    cy.visit('/overview.htm', { failOnStatusCode: false });

    // Unauthenticated session should not display account overview data
    cy.get('#accountTable').should('not.exist');
    cy.get('#loginPanel').should('be.visible');
  });
});
