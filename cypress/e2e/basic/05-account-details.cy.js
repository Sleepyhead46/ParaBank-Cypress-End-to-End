describe('05 - Account Details & Activity', () => {
  let targetAccountId;

  beforeEach(() => {
    cy.registerUniqueUser();

    // Open a second account so the primary account has a recorded debit transaction
    cy.intercept('GET', '**/services_proxy/bank/customers/*/accounts').as('getAccounts');
    cy.visit('/openaccount.htm');
    cy.wait('@getAccounts');
    cy.get('#fromAccountId option')
      .first()
      .invoke('val')
      .then((id) => {
        targetAccountId = id;
      });
    cy.intercept('POST', '**/services_proxy/bank/createAccount*').as('createAccount');
    cy.get('input[type="button"][value="Open New Account"]').click();
    cy.wait('@createAccount');

    // Navigate to Accounts Overview and select the primary account
    cy.visit('/overview.htm');
    cy.wait('@getAccounts');
  });

  it('should display account information and balance when selecting an account', () => {
    cy.get('#accountTable tbody tr a').contains(targetAccountId).click();

    cy.url().should('include', `/activity.htm?id=${targetAccountId}`);
    cy.get('#accountDetails').should('be.visible');
    cy.get('#accountId').should('have.text', targetAccountId);
    cy.get('#accountType').invoke('text').should('match', /^(CHECKING|SAVINGS)$/);
    cy.get('#balance').invoke('text').should('match', /^-?\$\d+\.\d{2}$/);
    cy.get('#availableBalance').invoke('text').should('match', /^\$\d+\.\d{2}$/);
  });

  it('should display account activity and allow filtering by period and type', () => {
    cy.get('#accountTable tbody tr a').contains(targetAccountId).click();

    cy.get('#accountActivity').should('be.visible');
    cy.get('#transactionTable tbody tr').should('have.length.at.least', 1);

    // Filter by Debit transactions
    cy.get('select#month').select('All');
    cy.get('select#transactionType').select('Debit');
    cy.get('#activityForm input[type="submit"][value="Go"]').click();

    cy.get('#transactionTable').should('be.visible');
    cy.get('#transactionTable tbody tr').should('have.length.at.least', 1);
  });
});
