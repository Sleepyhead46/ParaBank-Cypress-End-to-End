describe('03 - Account Overview', () => {
  beforeEach(() => {
    cy.registerUniqueUser();
    cy.intercept('GET', '**/services_proxy/bank/customers/*/accounts').as('getAccounts');
    cy.visit('/overview.htm');
    cy.wait('@getAccounts').its('response.statusCode').should('eq', 200);
  });

  it('should display the Accounts Overview page and table headers', () => {
    cy.get('#showOverview h1.title').should('contain', 'Accounts Overview');
    cy.get('#accountTable').should('be.visible');
    cy.get('#accountTable thead th').eq(0).should('contain', 'Account');
    cy.get('#accountTable thead th').eq(1).should('contain', 'Balance*');
    cy.get('#accountTable thead th').eq(2).should('contain', 'Available Amount');
  });

  it('should display account number, balance, available amount, and total row', () => {
    // First row contains the default account created upon registration
    cy.get('#accountTable tbody tr').should('have.length.at.least', 2);
    cy.get('#accountTable tbody tr')
      .first()
      .within(() => {
        cy.get('td').eq(0).find('a').invoke('text').should('match', /^\d+$/);
        cy.get('td').eq(1).invoke('text').should('match', /^-?\$\d+\.\d{2}$/);
        cy.get('td').eq(2).invoke('text').should('match', /^\$\d+\.\d{2}$/);
      });

    // Last row displays Total
    cy.get('#accountTable tbody tr').last().should('contain', 'Total');
  });

  it('should navigate between banking sections from the left menu', () => {
    cy.get('#leftPanel').contains('a', 'Open New Account').click();
    cy.url().should('include', '/openaccount.htm');
    cy.get('#openAccountForm h1.title').should('contain', 'Open New Account');

    cy.get('#leftPanel').contains('a', 'Transfer Funds').click();
    cy.url().should('include', '/transfer.htm');
    cy.get('#showForm h1.title').should('contain', 'Transfer Funds');

    cy.get('#leftPanel').contains('a', 'Bill Pay').click();
    cy.url().should('include', '/billpay.htm');
    cy.get('#billpayForm h1.title').should('contain', 'Bill Payment Service');

    cy.get('#leftPanel').contains('a', 'Find Transactions').click();
    cy.url().should('include', '/findtrans.htm');
    cy.get('#formContainer h1.title').should('contain', 'Find Transactions');

    cy.get('#leftPanel').contains('a', 'Update Contact Info').click();
    cy.url().should('include', '/updateprofile.htm');
    cy.get('#updateProfileForm h1.title').should('contain', 'Update Profile');

    cy.get('#leftPanel').contains('a', 'Accounts Overview').click();
    cy.url().should('include', '/overview.htm');
    cy.get('#showOverview h1.title').should('contain', 'Accounts Overview');
  });
});
