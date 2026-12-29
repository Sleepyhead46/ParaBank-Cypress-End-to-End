/**
 * E2E Test Suite: 04 - Open New Account
 *
 * Verifies opening new bank accounts (`/openaccount.htm`), including:
 * - Opening a SAVINGS account and confirming it appears in Accounts Overview
 * - Opening a CHECKING account and confirming it appears in Accounts Overview
 * - Displaying the error panel when the backend rejects account creation (HTTP 400)
 */
describe('04 - Open New Account', () => {
  // Runs before each test: load fixture data, create a user, and wait for funding accounts to load
  beforeEach(() => {
    cy.fixture('testData').as('data');
    cy.registerUniqueUser();
    // Intercept the GET request that fetches existing accounts for the funding dropdown
    cy.intercept('GET', '**/services_proxy/bank/customers/*/accounts').as('getAccounts');
    cy.visit('/openaccount.htm');
    cy.wait('@getAccounts').its('response.statusCode').should('eq', 200);
    // Ensure the funding account dropdown is populated before interacting
    cy.get('#fromAccountId option').should('have.length.at.least', 1);
  });

  // Test 1: Open a SAVINGS account and confirm the new account ID is listed in Accounts Overview
  it('should open a new SAVINGS account and verify it appears in Accounts Overview', function () {
    // Intercept the POST request to create the new account
    cy.intercept('POST', '**/services_proxy/bank/createAccount*').as('createAccount');

    // Select SAVINGS from the account type dropdown and submit
    cy.get('select#type').select(this.data.accounts.savingsType);
    cy.get('input[type="button"][value="Open New Account"]').click();

    // Wait for successful creation and verify confirmation UI
    cy.wait('@createAccount').its('response.statusCode').should('eq', 200);
    cy.get('#openAccountResult').should('be.visible');
    cy.get('#openAccountResult h1.title').should('contain', 'Account Opened!');

    // Read the generated numeric account ID, then navigate to Accounts Overview to verify it appears
    cy.get('#newAccountId')
      .invoke('text')
      .should('match', /^\d+$/)
      .then((newAccountId) => {
        // Verify the newly created account is listed on the Accounts Overview page
        cy.get('#leftPanel').contains('a', 'Accounts Overview').click();
        cy.get('#accountTable tbody').should('contain', newAccountId.trim());
      });
  });

  // Test 2: Open a CHECKING account and confirm the new account ID is listed in Accounts Overview
  it('should open a new CHECKING account and verify it appears in Accounts Overview', function () {
    cy.intercept('POST', '**/services_proxy/bank/createAccount*').as('createAccount');

    // Select CHECKING from the account type dropdown and submit
    cy.get('select#type').select(this.data.accounts.checkingType);
    cy.get('input[type="button"][value="Open New Account"]').click();

    // Wait for HTTP 200 response and verify the confirmation panel
    cy.wait('@createAccount').its('response.statusCode').should('eq', 200);
    cy.get('#openAccountResult').should('be.visible');
    cy.get('#openAccountResult h1.title').should('contain', 'Account Opened!');

    // Extract the new account ID and verify it is present in the Accounts Overview table
    cy.get('#newAccountId')
      .invoke('text')
      .should('match', /^\d+$/)
      .then((newAccountId) => {
        cy.get('#leftPanel').contains('a', 'Accounts Overview').click();
        cy.get('#accountTable tbody').should('contain', newAccountId.trim());
      });
  });

  // Test 3: Stub a server error response and verify the error UI is displayed
  it('should display an error panel if account creation fails on the server', function () {
    // Simulate a server-side failure for invalid account parameters using a mocked 400 response
    cy.intercept('POST', '**/services_proxy/bank/createAccount*', {
      statusCode: 400,
      body: { message: 'Invalid account request' },
    }).as('createAccountError');

    cy.get('select#type').select(this.data.accounts.savingsType);
    cy.get('input[type="button"][value="Open New Account"]').click();

    // Wait for the stubbed error response and verify the error panel becomes visible
    cy.wait('@createAccountError');
    cy.get('#openAccountError').should('be.visible');
    cy.get('#openAccountError h1.title').should('contain', 'Error!');
  });
});
