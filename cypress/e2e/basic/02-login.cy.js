/**
 * E2E Test Suite: 02 - User Login
 *
 * Verifies authentication on the ParaBank home/login page (`/index.htm`), including:
 * - Successful login with a newly registered valid user
 * - Error handling for an invalid username
 * - Error handling for an invalid password
 * - Validation error when submitting an empty login form
 */
describe('02 - User Login', () => {
  // Stores credentials of a freshly registered user created once for this suite
  let validUser;

  // Runs once before all tests in this `describe` block
  before(() => {
    // Create a dedicated test user so login tests never depend on pre-seeded demo DB state,
    // then log out so the browser starts unauthenticated
    cy.registerUniqueUser().then((user) => {
      validUser = user;
      cy.logout();
    });
  });

  // Runs before each test to load fixture data and navigate to the login page
  beforeEach(() => {
    cy.fixture('testData').as('data');
    cy.visit('/index.htm');
  });

  // Test 1: Authenticate with valid credentials and verify post-login landing page
  it('should login successfully with valid credentials', () => {
    // Enter the valid username and password into the login form and submit
    cy.get('form[name="login"] input[name="username"]').type(validUser.username);
    cy.get('form[name="login"] input[name="password"]').type(validUser.password);
    cy.get('form[name="login"] input[type="submit"][value="Log In"]').click();

    // Verify redirect to Accounts Overview and presence of authenticated navigation items
    cy.url().should('include', '/overview.htm');
    cy.get('#showOverview h1.title').should('contain', 'Accounts Overview');
    cy.get('#leftPanel').should('contain', 'Account Services');
    cy.get('#leftPanel a[href*="logout.htm"]').should('be.visible');
  });

  // Test 2: Attempt login with an unknown username and valid password
  it('should display an error message for an invalid username', function () {
    cy.get('form[name="login"] input[name="username"]').type(this.data.login.invalidUsername);
    cy.get('form[name="login"] input[name="password"]').type(validUser.password);
    cy.get('form[name="login"] input[type="submit"][value="Log In"]').click();

    // Assert the error heading and either of ParaBank's possible authentication error messages
    cy.get('#rightPanel h1.title').should('contain', 'Error!');
    cy.get('#rightPanel p.error')
      .should('be.visible')
      .invoke('text')
      .should(
        'match',
        /An internal error has occurred and has been logged\.|The username and password could not be verified\./
      );
  });

  // Test 3: Attempt login with a valid username and wrong password
  it('should display an error message for an invalid password', function () {
    cy.get('form[name="login"] input[name="username"]').type(validUser.username);
    cy.get('form[name="login"] input[name="password"]').type(this.data.login.invalidPassword);
    cy.get('form[name="login"] input[type="submit"][value="Log In"]').click();

    // Assert the error heading and matching server authentication failure message
    cy.get('#rightPanel h1.title').should('contain', 'Error!');
    cy.get('#rightPanel p.error')
      .should('be.visible')
      .invoke('text')
      .should(
        'match',
        /An internal error has occurred and has been logged\.|The username and password could not be verified\./
      );
  });

  // Test 4: Submit the login form without entering username or password
  it('should display an error message when submitting an empty login form', function () {
    cy.get('form[name="login"] input[type="submit"][value="Log In"]').click();

    // Verify the error heading and empty-credentials message from `testData.json`
    cy.get('#rightPanel h1.title').should('contain', 'Error!');
    cy.get('#rightPanel p.error').should('contain', this.data.login.emptyMessage);
  });
});
