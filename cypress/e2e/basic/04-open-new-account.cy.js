describe('04 - Open New Account', () => {
  beforeEach(() => {
    cy.fixture('testData').as('data');
    cy.registerUniqueUser();
    cy.intercept('GET', '**/services_proxy/bank/customers/*/accounts').as('getAccounts');
    cy.visit('/openaccount.htm');
    cy.wait('@getAccounts').its('response.statusCode').should('eq', 200);
    // Ensure the funding account dropdown is populated before interacting
    cy.get('#fromAccountId option').should('have.length.at.least', 1);
  });

  it('should open a new SAVINGS account and verify it appears in Accounts Overview', function () {
    cy.intercept('POST', '**/services_proxy/bank/createAccount*').as('createAccount');

    cy.get('select#type').select(this.data.accounts.savingsType);
    cy.get('input[type="button"][value="Open New Account"]').click();

    cy.wait('@createAccount').its('response.statusCode').should('eq', 200);
    cy.get('#openAccountResult').should('be.visible');
    cy.get('#openAccountResult h1.title').should('contain', 'Account Opened!');

    cy.get('#newAccountId')
      .invoke('text')
      .should('match', /^\d+$/)
      .then((newAccountId) => {
        // Verify the newly created account is listed on the Accounts Overview page
        cy.get('#leftPanel').contains('a', 'Accounts Overview').click();
        cy.get('#accountTable tbody').should('contain', newAccountId.trim());
      });
  });

  it('should open a new CHECKING account and verify it appears in Accounts Overview', function () {
    cy.intercept('POST', '**/services_proxy/bank/createAccount*').as('createAccount');

    cy.get('select#type').select(this.data.accounts.checkingType);
    cy.get('input[type="button"][value="Open New Account"]').click();

    cy.wait('@createAccount').its('response.statusCode').should('eq', 200);
    cy.get('#openAccountResult').should('be.visible');
    cy.get('#openAccountResult h1.title').should('contain', 'Account Opened!');

    cy.get('#newAccountId')
      .invoke('text')
      .should('match', /^\d+$/)
      .then((newAccountId) => {
        cy.get('#leftPanel').contains('a', 'Accounts Overview').click();
        cy.get('#accountTable tbody').should('contain', newAccountId.trim());
      });
  });

  it('should display an error panel if account creation fails on the server', function () {
    // Simulate a server-side failure for invalid account parameters
    cy.intercept('POST', '**/services_proxy/bank/createAccount*', {
      statusCode: 400,
      body: { message: 'Invalid account request' },
    }).as('createAccountError');

    cy.get('select#type').select(this.data.accounts.savingsType);
    cy.get('input[type="button"][value="Open New Account"]').click();

    cy.wait('@createAccountError');
    cy.get('#openAccountError').should('be.visible');
    cy.get('#openAccountError h1.title').should('contain', 'Error!');
  });
});
