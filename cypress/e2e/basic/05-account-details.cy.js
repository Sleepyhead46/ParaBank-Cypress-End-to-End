/**
 * E2E Test Suite: 05 - Account Details & Activity
 *
 * Verifies the Account Activity / Details page (`/activity.htm`), including:
 * - Navigating from Accounts Overview to a specific account's details view
 * - Validating account ID, account type (CHECKING/SAVINGS), balance, and available balance
 * - Viewing transaction history and filtering transactions by period and type
 */
describe('05 - Account Details & Activity', () => {
  // Stores the primary account ID created during registration
  let targetAccountId;

  // Runs before each test: create a user, open a second account to generate a debit transaction,
  // and navigate to Accounts Overview
  beforeEach(() => {
    cy.registerUniqueUser();

    // Open a second account so the primary account has a recorded debit transaction
    cy.intercept('GET', '**/services_proxy/bank/customers/*/accounts').as('getAccounts');
    cy.visit('/openaccount.htm');
    cy.wait('@getAccounts');
    // Capture the primary (first) account ID from the funding dropdown
    cy.get('#fromAccountId option')
      .first()
      .invoke('val')
      .then((id) => {
        targetAccountId = id;
      });
    // Submit the Open New Account form to trigger an initial transfer/debit on `targetAccountId`
    cy.intercept('POST', '**/services_proxy/bank/createAccount*').as('createAccount');
    cy.get('input[type="button"][value="Open New Account"]').click();
    cy.wait('@createAccount');

    // Navigate to Accounts Overview and wait for accounts data before each test starts
    cy.visit('/overview.htm');
    cy.wait('@getAccounts');
  });

  // Test 1: Click an account link and verify all account detail fields are rendered properly
  it('should display account information and balance when selecting an account', () => {
    // Click the target account link in the Accounts Overview table
    cy.get('#accountTable tbody tr a').contains(targetAccountId).click();

    // Verify URL query parameter and account detail values
    cy.url().should('include', `/activity.htm?id=${targetAccountId}`);
    cy.get('#accountDetails').should('be.visible');
    cy.get('#accountId').should('have.text', targetAccountId);
    cy.get('#accountType').invoke('text').should('match', /^(CHECKING|SAVINGS)$/);
    cy.get('#balance').invoke('text').should('match', /^-?\$\d+\.\d{2}$/);
    cy.get('#availableBalance').invoke('text').should('match', /^\$\d+\.\d{2}$/);
  });

  // Test 2: Verify the transaction table renders and supports filtering by month and transaction type
  it('should display account activity and allow filtering by period and type', () => {
    cy.get('#accountTable tbody tr a').contains(targetAccountId).click();

    // Confirm the activity section and at least one transaction row are visible
    cy.get('#accountActivity').should('be.visible');
    cy.get('#transactionTable tbody tr').should('have.length.at.least', 1);

    // Filter by All months and Debit transactions, then submit the filter form
    cy.get('select#month').select('All');
    cy.get('select#transactionType').select('Debit');
    cy.get('#activityForm input[type="submit"][value="Go"]').click();

    // Verify the filtered transaction table remains visible with matching Debit rows
    cy.get('#transactionTable').should('be.visible');
    cy.get('#transactionTable tbody tr').should('have.length.at.least', 1);
  });
});
