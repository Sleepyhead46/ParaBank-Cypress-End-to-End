/**
 * E2E Test Suite: 07 - Bill Payment
 *
 * Verifies the Bill Payment Service (`/billpay.htm`), including:
 * - Submitting a valid bill payment and confirming payee name & payment amount
 * - Client-side validation errors when all required fields are left empty
 * - Validation error when `verifyAccount` does not match `payee.accountNumber`
 * - Validation error when a non-numeric/invalid payment amount is entered
 */
describe('07 - Bill Payment', () => {
  // Runs before each test: load fixture data, register a fresh user, and visit `/billpay.htm`
  beforeEach(() => {
    cy.fixture('testData').as('data');
    cy.registerUniqueUser();
    cy.visit('/billpay.htm');
  });

  // Test 1: Fill out the bill pay form with valid data, submit, and verify confirmation
  it('should submit a valid bill payment and display confirmation', function () {
    const bp = this.data.billPay;
    // Intercept the billpay POST request to verify server response status
    cy.intercept('POST', '**/services_proxy/bank/billpay*').as('submitBillPay');

    // Fill out payee contact info, matching account numbers, and payment amount
    cy.get('input[name="payee.name"]').type(bp.payeeName);
    cy.get('input[name="payee.address.street"]').type(bp.street);
    cy.get('input[name="payee.address.city"]').type(bp.city);
    cy.get('input[name="payee.address.state"]').type(bp.state);
    cy.get('input[name="payee.address.zipCode"]').type(bp.zipCode);
    cy.get('input[name="payee.phoneNumber"]').type(bp.phoneNumber);
    cy.get('input[name="payee.accountNumber"]').type(bp.payeeAccount);
    cy.get('input[name="verifyAccount"]').type(bp.payeeAccount);
    cy.get('input[name="amount"]').type(bp.validAmount);

    // Click Send Payment button
    cy.get('input[type="button"][value="Send Payment"]').click();

    // Verify API returns HTTP 200 and confirmation panel displays payee name and amount
    cy.wait('@submitBillPay').its('response.statusCode').should('eq', 200);
    cy.get('#billpayResult').should('be.visible');
    cy.get('#billpayResult h1.title').should('contain', 'Bill Payment Complete');
    cy.get('#payeeName').should('have.text', bp.payeeName);
    cy.get('#amount').should('have.text', `$${bp.validAmount}`);
  });

  // Test 2: Click Send Payment with an empty form and verify every required-field error appears
  it('should display validation errors when required fields are missing', () => {
    cy.get('input[type="button"][value="Send Payment"]').click();

    // Assert each validation element becomes visible with its expected message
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

  // Test 3: Enter mismatched account numbers and verify the mismatch validation message
  it('should display an error when verify account number does not match', function () {
    const bp = this.data.billPay;

    cy.get('input[name="payee.name"]').type(bp.payeeName);
    cy.get('input[name="payee.address.street"]').type(bp.street);
    cy.get('input[name="payee.address.city"]').type(bp.city);
    cy.get('input[name="payee.address.state"]').type(bp.state);
    cy.get('input[name="payee.address.zipCode"]').type(bp.zipCode);
    cy.get('input[name="payee.phoneNumber"]').type(bp.phoneNumber);
    cy.get('input[name="payee.accountNumber"]').type(bp.payeeAccount);
    // Intentionally enter a different account number in the verify field
    cy.get('input[name="verifyAccount"]').type(bp.mismatchAccount);
    cy.get('input[name="amount"]').type(bp.validAmount);

    cy.get('input[type="button"][value="Send Payment"]').click();

    // Assert the account mismatch error is visible
    cy.get('#validationModel-verifyAccount-mismatch')
      .should('be.visible')
      .and('contain', 'The account numbers do not match.');
  });

  // Test 4: Enter an invalid amount string and verify the invalid-amount validation message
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
    // Intentionally enter an invalid amount from fixture data
    cy.get('input[name="amount"]').type(bp.invalidAmount);

    cy.get('input[type="button"][value="Send Payment"]').click();

    // Assert the invalid amount validation error is visible
    cy.get('#validationModel-amount-invalid')
      .should('be.visible')
      .and('contain', 'Please enter a valid amount.');
  });
});
