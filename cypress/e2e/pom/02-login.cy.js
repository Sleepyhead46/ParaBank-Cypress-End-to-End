const loginPage = require('../../pages/LoginPage');
const accountsOverviewPage = require('../../pages/AccountsOverviewPage');

/**
 * E2E Test Suite (POM): 02 - User Login
 *
 * Verifies authentication on the ParaBank home/login page (`/index.htm`) using `LoginPage`
 * and `AccountsOverviewPage`, including:
 * - Successful login with a newly registered valid user
 * - Error handling for an invalid username
 * - Error handling for an invalid password
 * - Validation error when submitting an empty login form
 */
describe('02 - User Login (POM)', () => {
  // Holds credentials for a fresh user created once for all tests in this suite
  let validUser;

  // Runs once before all tests: register an isolated user and log out to start unauthenticated
  before(() => {
    cy.registerUniqueUser().then((user) => {
      validUser = user;
      cy.logout();
    });
  });

  // Runs before each test: load fixture data and open the login page
  beforeEach(() => {
    cy.fixture('testData').as('data');
    loginPage.visit();
  });

  // Test 1: Authenticate with valid credentials and verify redirect to Accounts Overview
  it('should login successfully with valid credentials', () => {
    loginPage.login(validUser.username, validUser.password);

    // Confirm post-login URL, page heading, and authenticated left-panel navigation
    cy.url().should('include', '/overview.htm');
    accountsOverviewPage.pageTitle.should('contain', 'Accounts Overview');
    accountsOverviewPage.leftPanel.should('contain', 'Account Services');
    accountsOverviewPage.logoutLink.should('be.visible');
  });

  // Test 2: Attempt login with an unknown username and valid password
  it('should display an error message for an invalid username', function () {
    loginPage.login(this.data.login.invalidUsername, validUser.password);

    // Verify Error heading and either of ParaBank's server-side authentication error messages
    loginPage.errorTitle.should('contain', 'Error!');
    loginPage.errorMessage
      .should('be.visible')
      .invoke('text')
      .should(
        'match',
        /An internal error has occurred and has been logged\.|The username and password could not be verified\./
      );
  });

  // Test 3: Attempt login with a valid username and wrong password
  it('should display an error message for an invalid password', function () {
    loginPage.login(validUser.username, this.data.login.invalidPassword);

    // Verify Error heading and server authentication failure message
    loginPage.errorTitle.should('contain', 'Error!');
    loginPage.errorMessage
      .should('be.visible')
      .invoke('text')
      .should(
        'match',
        /An internal error has occurred and has been logged\.|The username and password could not be verified\./
      );
  });

  // Test 4: Submit the login form without entering username or password
  it('should display an error message when submitting an empty login form', function () {
    loginPage.loginButton.click();

    // Verify Error heading and expected empty-credentials validation text
    loginPage.errorTitle.should('contain', 'Error!');
    loginPage.errorMessage.should('contain', this.data.login.emptyMessage);
  });
});
