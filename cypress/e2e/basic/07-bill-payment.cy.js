describe('07 - Bill Payment', () => {
  beforeEach(() => {
    cy.fixture('testData').as('data');
    cy.registerUniqueUser();
    cy.visit('/billpay.htm');
  });

  it('should submit a valid bill payment and display confirmation', function () {
    const bp = this.data.billPay;
    cy.intercept('POST', '**/services_proxy/bank/billpay*').as('submitBillPay');

    cy.get('input[name="payee.name"]').type(bp.payeeName);
    cy.get('input[name="payee.address.street"]').type(bp.street);
    cy.get('input[name="payee.address.city"]').type(bp.city);
    cy.get('input[name="payee.address.state"]').type(bp.state);
    cy.get('input[name="payee.address.zipCode"]').type(bp.zipCode);
    cy.get('input[name="payee.phoneNumber"]').type(bp.phoneNumber);
    cy.get('input[name="payee.accountNumber"]').type(bp.payeeAccount);
    cy.get('input[name="verifyAccount"]').type(bp.payeeAccount);
    cy.get('input[name="amount"]').type(bp.validAmount);

    cy.get('input[type="button"][value="Send Payment"]').click();

    cy.wait('@submitBillPay').its('response.statusCode').should('eq', 200);
    cy.get('#billpayResult').should('be.visible');
    cy.get('#billpayResult h1.title').should('contain', 'Bill Payment Complete');
    cy.get('#payeeName').should('have.text', bp.payeeName);
    cy.get('#amount').should('have.text', `$${bp.validAmount}`);
  });

  it('should display validation errors when required fields are missing', () => {
    cy.get('input[type="button"][value="Send Payment"]').click();

    cy.get('#validationModel-name').should('be.visible').and('contain', 'Payee name is required.');
    cy.get('#validationModel-address').should('be.visible').and('contain', 'Address is required.');
    cy.get('#validationModel-city').should('be.visible').and('contain', 'City is required.');
    cy.get('#validationModel-state').should('be.visible').and('contain', 'State is required.');
    cy.get('#validationModel-zipCode').should('be.visible').and('contain', 'Zip Code is required.');
    cy.get('#validationModel-phoneNumber')
      .should('be.visible')
      .and('contain', 'Phone number is required.');
    cy.get('#validationModel-account-empty')
      .should('be.visible')
      .and('contain', 'Account number is required.');
    cy.get('#validationModel-verifyAccount-empty')
      .should('be.visible')
      .and('contain', 'Account number is required.');
    cy.get('#validationModel-amount-empty')
      .should('be.visible')
      .and('contain', 'The amount cannot be empty.');
  });

  it('should display an error when verify account number does not match', function () {
    const bp = this.data.billPay;

    cy.get('input[name="payee.name"]').type(bp.payeeName);
    cy.get('input[name="payee.address.street"]').type(bp.street);
    cy.get('input[name="payee.address.city"]').type(bp.city);
    cy.get('input[name="payee.address.state"]').type(bp.state);
    cy.get('input[name="payee.address.zipCode"]').type(bp.zipCode);
    cy.get('input[name="payee.phoneNumber"]').type(bp.phoneNumber);
    cy.get('input[name="payee.accountNumber"]').type(bp.payeeAccount);
    cy.get('input[name="verifyAccount"]').type(bp.mismatchAccount);
    cy.get('input[name="amount"]').type(bp.validAmount);

    cy.get('input[type="button"][value="Send Payment"]').click();

    cy.get('#validationModel-verifyAccount-mismatch')
      .should('be.visible')
      .and('contain', 'The account numbers do not match.');
  });

  it('should display an error when an invalid amount is entered', function () {
    const bp = this.data.billPay;

    cy.get('input[name="payee.name"]').type(bp.payeeName);
    cy.get('input[name="payee.address.street"]').type(bp.street);
    cy.get('input[name="payee.address.city"]').type(bp.city);
    cy.get('input[name="payee.address.state"]').type(bp.state);
    cy.get('input[name="payee.address.zipCode"]').type(bp.zipCode);
    cy.get('input[name="payee.phoneNumber"]').type(bp.phoneNumber);
    cy.get('input[name="payee.accountNumber"]').type(bp.payeeAccount);
    cy.get('input[name="verifyAccount"]').type(bp.payeeAccount);
    cy.get('input[name="amount"]').type(bp.invalidAmount);

    cy.get('input[type="button"][value="Send Payment"]').click();

    cy.get('#validationModel-amount-invalid')
      .should('be.visible')
      .and('contain', 'Please enter a valid amount.');
  });
});
