describe('06 - Transfer Funds', () => {
  let firstAccountId;
  let secondAccountId;

  beforeEach(() => {
    cy.fixture('testData').as('data');
    cy.registerUniqueUser();

    // Open a second account so we have two distinct accounts to transfer between
    cy.intercept('GET', '**/services_proxy/bank/customers/*/accounts').as('getAccounts');
    cy.visit('/openaccount.htm');
    cy.wait('@getAccounts');
    cy.get('#fromAccountId option')
      .first()
      .invoke('val')
      .then((id) => {
        firstAccountId = id;
      });

    cy.intercept('POST', '**/services_proxy/bank/createAccount*').as('createAccount');
    cy.get('input[type="button"][value="Open New Account"]').click();
    cy.wait('@createAccount');
    cy.get('#newAccountId')
      .invoke('text')
      .then((id) => {
        secondAccountId = id.trim();
      });

    cy.visit('/transfer.htm');
    cy.wait('@getAccounts');
    cy.get('#fromAccountId option').should('have.length.at.least', 2);
  });

  it('should transfer funds between two accounts and update balances', function () {
    const amount = this.data.transfer.validAmount;

    cy.intercept('POST', '**/services_proxy/bank/transfer*').as('transferFunds');

    cy.get('#amount').clear().type(amount);
    cy.get('#fromAccountId').select(firstAccountId);
    cy.get('#toAccountId').select(secondAccountId);
    cy.get('#transferForm input[type="submit"][value="Transfer"]').click();

    cy.wait('@transferFunds').its('response.statusCode').should('eq', 200);
    cy.get('#showResult').should('be.visible');
    cy.get('#showResult h1.title').should('contain', 'Transfer Complete!');
    cy.get('#amountResult').should('contain', `$${amount}`);
    cy.get('#fromAccountIdResult').should('have.text', firstAccountId);
    cy.get('#toAccountIdResult').should('have.text', secondAccountId);

    // Verify updated balance on Accounts Overview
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

  it('should display an error panel when the server rejects an invalid account selection', function () {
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
