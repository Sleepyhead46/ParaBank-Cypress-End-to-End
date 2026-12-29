const openNewAccountPage = require('../../pages/OpenNewAccountPage');
const accountsOverviewPage = require('../../pages/AccountsOverviewPage');
const accountActivityPage = require('../../pages/AccountActivityPage');

/**
 * E2E Test Suite (POM): 05 - Account Details & Activity
 *
 * Verifies the Account Activity / Details page (`/activity.htm`) using Page Objects:
 * - Navigating from Accounts Overview to a specific account's details view
 * - Validating account ID, account type (CHECKING/SAVINGS), balance, and available balance
 * - Viewing transaction history and filtering transactions by period and type
 */
describe('05 - Account Details & Activity (POM)', () => {
  // Primary account ID captured during `beforeEach` setup
  let targetAccountId;

  // Runs before each test: register a user, open a second account to create a debit transaction,
  // and navigate to Accounts Overview
  beforeEach(() => {
    cy.registerUniqueUser();

    // Open `/openaccount.htm` and record the primary funding account ID
    openNewAccountPage.visitWithAccountsWait();
    openNewAccountPage.fromAccountOptions
      .first()
      .invoke('val')
      .then((id) => {
        targetAccountId = id;
      });

    // Create a second account so `targetAccountId` has a recorded initial transfer/debit
    cy.intercept('POST', '**/services_proxy/bank/createAccount*').as('createAccount');
    openNewAccountPage.submit();
    cy.wait('@createAccount');

    // Load Accounts Overview before each test starts
    accountsOverviewPage.visitWithAccountsWait();
  });

  // Test 1: Open the target account and verify all account detail fields render correctly
  it('should display account information and balance when selecting an account', () => {
    accountsOverviewPage.clickAccount(targetAccountId);

    cy.url().should('include', `/activity.htm?id=${targetAccountId}`);
    accountActivityPage.accountDetails.should('be.visible');
    accountActivityPage.accountId.should('have.text', targetAccountId);
    accountActivityPage.accountType.invoke('text').should('match', /^(CHECKING|SAVINGS)$/);
    accountActivityPage.balance.invoke('text').should('match', /^-?\$\d+\.\d{2}$/);
    accountActivityPage.availableBalance.invoke('text').should('match', /^\$\d+\.\d{2}$/);
  });

  // Test 2: Verify transaction history renders and supports filtering by month and type
  it('should display account activity and allow filtering by period and type', () => {
    accountsOverviewPage.clickAccount(targetAccountId);

    accountActivityPage.accountActivity.should('be.visible');
    accountActivityPage.transactionRows.should('have.length.at.least', 1);

    // Filter to All months and Debit transactions
    accountActivityPage.filterTransactions('All', 'Debit');

    accountActivityPage.transactionTable.should('be.visible');
    accountActivityPage.transactionRows.should('have.length.at.least', 1);
  });
});
