const openNewAccountPage = require('../../pages/OpenNewAccountPage');
const transferFundsPage = require('../../pages/TransferFundsPage');
const accountsOverviewPage = require('../../pages/AccountsOverviewPage');

/**
 * E2E Test Suite (POM): 06 - Transfer Funds
 *
 * Verifies fund transfers between two accounts (`/transfer.htm`) using `TransferFundsPage`:
 * - Successful transfer of a valid amount and balance update verification in Accounts Overview
 * - Handling of edge-case amounts: zero (`0`) and negative (`-10`)
 * - Error handling for invalid non-numeric amount input
 * - Error handling when the server rejects an invalid account selection (stubbed HTTP 400)
 */
describe('06 - Transfer Funds (POM)', () => {
  // Source and destination account IDs populated in `beforeEach`
  let firstAccountId;
  let secondAccountId;

  // Runs before each test: register a user, create a second account, and load `/transfer.htm`
  beforeEach(() => {
    cy.fixture('testData').as('data');
    cy.registerUniqueUser();

    // Capture the primary account ID from Open New Account
    openNewAccountPage.visitWithAccountsWait();
    openNewAccountPage.fromAccountOptions
      .first()
      .invoke('val')
      .then((id) => {
        firstAccountId = id;
      });

    // Create a second account and store its ID as `secondAccountId`
    cy.intercept('POST', '**/services_proxy/bank/createAccount*').as('createAccount');
    openNewAccountPage.submit();
    cy.wait('@createAccount');
    openNewAccountPage.newAccountId
      .invoke('text')
      .then((id) => {
        secondAccountId = id.trim();
      });

    // Open Transfer Funds and wait until at least 2 accounts are populated
    transferFundsPage.visitWithAccountsWait(2);
  });

  // Test 1: Transfer a valid amount and verify both confirmation UI and updated balance
  it('should transfer funds between two accounts and update balances', function () {
    const amount = this.data.transfer.validAmount;

    cy.intercept('POST', '**/services_proxy/bank/transfer*').as('transferFunds');

    transferFundsPage.transfer(amount, firstAccountId, secondAccountId);

    // Verify transfer API succeeded and confirmation summary matches
    cy.wait('@transferFunds').its('response.statusCode').should('eq', 200);
    transferFundsPage.resultPanel.should('be.visible');
    transferFundsPage.resultTitle.should('contain', 'Transfer Complete!');
    transferFundsPage.amountResult.should('contain', `$${amount}`);
    transferFundsPage.fromAccountResult.should('have.text', firstAccountId);
    transferFundsPage.toAccountResult.should('have.text', secondAccountId);

    // Navigate to Accounts Overview and verify destination balance increased ($100 + $25 = $125.00)
    cy.intercept('GET', '**/services_proxy/bank/customers/*/accounts').as('refreshAccounts');
    transferFundsPage.clickNavLink('Accounts Overview');
    cy.wait('@refreshAccounts');
    accountsOverviewPage
      .getAccountRow(secondAccountId)
      .find('td')
      .eq(1)
      .should('contain', '$125.00');
  });

  // Test 2: Submit a $0 transfer and verify whichever valid UI state ParaBank returns
  it('should handle zero amount transfer submission', function () {
    cy.intercept('POST', '**/services_proxy/bank/transfer*').as('transferZero');

    transferFundsPage.transfer(this.data.transfer.zeroAmount, firstAccountId, secondAccountId);

    cy.wait('@transferZero').then((interception) => {
      if (interception.response.statusCode === 200) {
        transferFundsPage.resultPanel.should('be.visible');
        transferFundsPage.amountResult.should('contain', '$0.00');
      } else {
        transferFundsPage.errorPanel.should('be.visible');
      }
    });
  });

  // Test 3: Submit a negative transfer amount and verify the UI displays confirmation or error
  it('should handle negative amount transfer submission', function () {
    cy.intercept('POST', '**/services_proxy/bank/transfer*').as('transferNegative');

    transferFundsPage.transfer(this.data.transfer.negativeAmount, firstAccountId, secondAccountId);

    cy.wait('@transferNegative').then((interception) => {
      if (interception.response.statusCode >= 400) {
        transferFundsPage.errorPanel.should('be.visible');
      } else {
        transferFundsPage.resultPanel.should('be.visible');
      }
    });
  });

  // Test 4: Submit a non-numeric amount and verify an HTTP >= 400 response & error panel
  it('should display an error panel when transferring an invalid non-numeric amount', function () {
    cy.intercept('POST', '**/services_proxy/bank/transfer*').as('transferInvalid');

    transferFundsPage.transfer(this.data.transfer.invalidAmount, firstAccountId, secondAccountId);

    cy.wait('@transferInvalid').its('response.statusCode').should('be.gte', 400);
    transferFundsPage.errorPanel.should('be.visible');
    transferFundsPage.errorTitle.should('contain', 'Error!');
  });

  // Test 5: Stub a 400 Bad Request response and verify the error panel becomes visible
  it('should display an error panel when the server rejects an invalid account selection', function () {
    cy.intercept('POST', '**/services_proxy/bank/transfer*', {
      statusCode: 400,
      body: { message: 'Invalid account ID' },
    }).as('transferBadAccount');

    transferFundsPage.transfer(this.data.transfer.validAmount);

    cy.wait('@transferBadAccount');
    transferFundsPage.errorPanel.should('be.visible');
    transferFundsPage.errorTitle.should('contain', 'Error!');
  });
});
