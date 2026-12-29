const openNewAccountPage = require('../../pages/OpenNewAccountPage');
const accountsOverviewPage = require('../../pages/AccountsOverviewPage');

/**
 * E2E Test Suite (POM): 04 - Open New Account
 *
 * Verifies opening new bank accounts (`/openaccount.htm`) using `OpenNewAccountPage`:
 * - Opening a SAVINGS account and confirming it appears in Accounts Overview
 * - Opening a CHECKING account and confirming it appears in Accounts Overview
 * - Displaying the error panel when the backend rejects account creation (stubbed HTTP 400)
 */
describe('04 - Open New Account (POM)', () => {
  // Runs before each test: load fixture data, register a user, and wait for funding accounts to load
  beforeEach(() => {
    cy.fixture('testData').as('data');
    cy.registerUniqueUser();
    openNewAccountPage.visitWithAccountsWait();
  });

  // Test 1: Open a SAVINGS account and confirm the generated account ID is listed in Overview
  it('should open a new SAVINGS account and verify it appears in Accounts Overview', function () {
    cy.intercept('POST', '**/services_proxy/bank/createAccount*').as('createAccount');

    openNewAccountPage.selectAccountType(this.data.accounts.savingsType);
    openNewAccountPage.submit();

    // Verify API returns HTTP 200 and confirmation panel is visible
    cy.wait('@createAccount').its('response.statusCode').should('eq', 200);
    openNewAccountPage.resultPanel.should('be.visible');
    openNewAccountPage.resultTitle.should('contain', 'Account Opened!');

    // Capture the new numeric account ID and verify it appears in the Accounts Overview table
    openNewAccountPage.newAccountId
      .invoke('text')
      .should('match', /^\d+$/)
      .then((newAccountId) => {
        openNewAccountPage.clickNavLink('Accounts Overview');
        accountsOverviewPage.tableBody.should('contain', newAccountId.trim());
      });
  });

  // Test 2: Open a CHECKING account and confirm the generated account ID is listed in Overview
  it('should open a new CHECKING account and verify it appears in Accounts Overview', function () {
    cy.intercept('POST', '**/services_proxy/bank/createAccount*').as('createAccount');

    openNewAccountPage.selectAccountType(this.data.accounts.checkingType);
    openNewAccountPage.submit();

    cy.wait('@createAccount').its('response.statusCode').should('eq', 200);
    openNewAccountPage.resultPanel.should('be.visible');
    openNewAccountPage.resultTitle.should('contain', 'Account Opened!');

    openNewAccountPage.newAccountId
      .invoke('text')
      .should('match', /^\d+$/)
      .then((newAccountId) => {
        openNewAccountPage.clickNavLink('Accounts Overview');
        accountsOverviewPage.tableBody.should('contain', newAccountId.trim());
      });
  });

  // Test 3: Stub a 400 error from `createAccount` and verify the error panel is displayed
  it('should display an error panel if account creation fails on the server', function () {
    cy.intercept('POST', '**/services_proxy/bank/createAccount*', {
      statusCode: 400,
      body: { message: 'Invalid account request' },
    }).as('createAccountError');

    openNewAccountPage.selectAccountType(this.data.accounts.savingsType);
    openNewAccountPage.submit();

    cy.wait('@createAccountError');
    openNewAccountPage.errorPanel.should('be.visible');
    openNewAccountPage.errorTitle.should('contain', 'Error!');
  });
});
