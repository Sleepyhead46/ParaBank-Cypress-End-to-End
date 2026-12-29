/**
 * E2E Test Suite: 06 - Transfer Funds
 *
 * Verifies fund transfers between two accounts (`/transfer.htm`), including:
 * - Successful transfer of a valid amount and balance update verification in Accounts Overview
 * - Handling of edge-case amounts: zero (`0`) and negative (`-10`)
 * - Error handling for invalid non-numeric amount input
 * - Error handling when the server rejects an invalid account selection (stubbed 400)
 */
describe('06 - Transfer Funds', () => {
  // IDs of the source and destination accounts created in `beforeEach`
  let firstAccountId;
  let secondAccountId;

  // Runs before each test: register a user, create a second account, and open `/transfer.htm`
  beforeEach(() => {
    cy.fixture('testData').as('data');
    cy.registerUniqueUser();

    // Open a second account so we have two distinct accounts to transfer between
    cy.intercept('GET', '**/services_proxy/bank/customers/*/accounts').as('getAccounts');
    cy.visit('/openaccount.htm');
    cy.wait('@getAccounts');
    // Save the existing primary account ID as `firstAccountId`
    cy.get('#fromAccountId option')
      .first()
      .invoke('val')
      .then((id) => {
        firstAccountId = id;
      });

    // Create the second account and store its newly generated ID as `secondAccountId`
    cy.intercept('POST', '**/services_proxy/bank/createAccount*').as('createAccount');
    cy.get('input[type="button"][value="Open New Account"]').click();
    cy.wait('@createAccount');
    cy.get('#newAccountId')
      .invoke('text')
      .then((id) => {
        secondAccountId = id.trim();
      });

    // Navigate to Transfer Funds and wait until both accounts are loaded in the dropdown
    cy.visit('/transfer.htm');
    cy.wait('@getAccounts');
    cy.get('#fromAccountId option').should('have.length.at.least', 2);
  });

  // Test 1: Transfer a valid amount and verify both the confirmation screen and updated balance
  it('should transfer funds between two accounts and update balances', function () {
    const amount = this.data.transfer.validAmount;

    cy.intercept('POST', '**/services_proxy/bank/transfer*').as('transferFunds');

    // Enter amount, choose source and destination accounts, and submit transfer
    cy.get('#amount').clear().type(amount);
    cy.get('#fromAccountId').select(firstAccountId);
    cy.get('#toAccountId').select(secondAccountId);
    cy.get('#transferForm input[type="submit"][value="Transfer"]').click();

    // Verify transfer API succeeded and confirmation details match
    cy.wait('@transferFunds').its('response.statusCode').should('eq', 200);
    cy.get('#showResult').should('be.visible');
    cy.get('#showResult h1.title').should('contain', 'Transfer Complete!');
    cy.get('#amountResult').should('contain', `$${amount}`);
    cy.get('#fromAccountIdResult').should('have.text', firstAccountId);
    cy.get('#toAccountIdResult').should('have.text', secondAccountId);

    // Verify updated balance on Accounts Overview (initial $100 + $25.00 transfer = $125.00)
    cy.intercept('GET', '**/services_proxy/bank/customers/*/accounts').as('refreshAccounts');
    cy.get('#leftPanel').contains('a', 'Accounts Overview').click();
    cy.wait('@refreshAccounts');
    cy.get('#accountTable tbody tr')
      .contains('a', secondAccountId)
      .parents('tr')
      .find('td')
      .eq(1)
      .should('contain', '$125.00');
  });

  // Test 2: Submit a $0 transfer and assert whichever valid UI state ParaBank returns
  it('should handle zero amount transfer submission', function () {
    cy.intercept('POST', '**/services_proxy/bank/transfer*').as('transferZero');

    cy.get('#amount').clear().type(this.data.transfer.zeroAmount);
    cy.get('#fromAccountId').select(firstAccountId);
    cy.get('#toAccountId').select(secondAccountId);
    cy.get('#transferForm input[type="submit"][value="Transfer"]').click();

    cy.wait('@transferZero').then((interception) => {
      // ParaBank either completes $0.00 or returns a 400 error panel depending on server validation
      if (interception.response.statusCode === 200) {
        cy.get('#showResult').should('be.visible');
        cy.get('#amountResult').should('contain', '$0.00');
      } else {
        cy.get('#showError').should('be.visible');
      }
    });
  });

  // Test 3: Submit a negative transfer amount and verify the UI handles success or error status
  it('should handle negative amount transfer submission', function () {
    cy.intercept('POST', '**/services_proxy/bank/transfer*').as('transferNegative');

    cy.get('#amount').clear().type(this.data.transfer.negativeAmount);
    cy.get('#fromAccountId').select(firstAccountId);
    cy.get('#toAccountId').select(secondAccountId);
    cy.get('#transferForm input[type="submit"][value="Transfer"]').click();

    cy.wait('@transferNegative').then((interception) => {
      if (interception.response.statusCode >= 400) {
        cy.get('#showError').should('be.visible');
      } else {
        cy.get('#showResult').should('be.visible');
      }
    });
  });

  // Test 4: Submit a non-numeric transfer amount and verify an error response & error panel
  it('should display an error panel when transferring an invalid non-numeric amount', function () {
    cy.intercept('POST', '**/services_proxy/bank/transfer*').as('transferInvalid');

    cy.get('#amount').clear().type(this.data.transfer.invalidAmount);
    cy.get('#fromAccountId').select(firstAccountId);
    cy.get('#toAccountId').select(secondAccountId);
    cy.get('#transferForm input[type="submit"][value="Transfer"]').click();

    cy.wait('@transferInvalid').its('response.statusCode').should('be.gte', 400);
    cy.get('#showError').should('be.visible');
    cy.get('#showError h1.title').should('contain', 'Error!');
  });

  // Test 5: Stub a 400 Bad Request from the transfer API and verify the error panel is shown
  it('should display an error panel when the server rejects an invalid account selection', function () {
    // Mock server rejection for invalid account IDs
    cy.intercept('POST', '**/services_proxy/bank/transfer*', {
      statusCode: 400,
      body: { message: 'Invalid account ID' },
    }).as('transferBadAccount');

    cy.get('#amount').clear().type(this.data.transfer.validAmount);
    cy.get('#transferForm input[type="submit"][value="Transfer"]').click();

    cy.wait('@transferBadAccount');
    cy.get('#showError').should('be.visible');
    cy.get('#showError h1.title').should('contain', 'Error!');
  });
});
