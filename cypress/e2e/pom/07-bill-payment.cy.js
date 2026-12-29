const billPayPage = require('../../pages/BillPayPage');

/**
 * E2E Test Suite (POM): 07 - Bill Payment
 *
 * Verifies the Bill Payment Service (`/billpay.htm`) using `BillPayPage`:
 * - Submitting a valid bill payment and confirming payee name & payment amount
 * - Client-side validation errors when all required fields are left empty
 * - Validation error when `verifyAccount` does not match `payee.accountNumber`
 * - Validation error when an invalid/non-numeric payment amount is entered
 */
describe('07 - Bill Payment (POM)', () => {
  // Runs before each test: load fixture data, register a fresh user, and open `/billpay.htm`
  beforeEach(() => {
    cy.fixture('testData').as('data');
    cy.registerUniqueUser();
    billPayPage.visit();
  });

  // Test 1: Submit a valid bill payment and verify the confirmation screen
  it('should submit a valid bill payment and display confirmation', function () {
    const bp = this.data.billPay;
    cy.intercept('POST', '**/services_proxy/bank/billpay*').as('submitBillPay');

    billPayPage.payBill({
      ...bp,
      verifyAccount: bp.payeeAccount,
      amount: bp.validAmount,
    });

    // Assert HTTP 200 and matching payee name and amount on `#billpayResult`
    cy.wait('@submitBillPay').its('response.statusCode').should('eq', 200);
    billPayPage.resultPanel.should('be.visible');
    billPayPage.resultTitle.should('contain', 'Bill Payment Complete');
    billPayPage.payeeNameResult.should('have.text', bp.payeeName);
    billPayPage.amountResult.should('have.text', `$${bp.validAmount}`);
  });

  // Test 2: Submit an empty bill pay form and verify all required-field validation messages
  it('should display validation errors when required fields are missing', () => {
    billPayPage.submit();

    const expectedErrors = [
      ['name', 'Payee name is required.'],
      ['address', 'Address is required.'],
      ['city', 'City is required.'],
      ['state', 'State is required.'],
      ['zipCode', 'Zip Code is required.'],
      ['phoneNumber', 'Phone number is required.'],
      ['account-empty', 'Account number is required.'],
      ['verifyAccount-empty', 'Account number is required.'],
      ['amount-empty', 'The amount cannot be empty.'],
    ];

    expectedErrors.forEach(([key, message]) => {
      billPayPage.validationError(key).should('be.visible').and('contain', message);
    });
  });

  // Test 3: Enter mismatched account numbers and verify the mismatch validation error
  it('should display an error when verify account number does not match', function () {
    const bp = this.data.billPay;

    billPayPage.payBill({
      ...bp,
      verifyAccount: bp.mismatchAccount,
      amount: bp.validAmount,
    });

    billPayPage
      .validationError('verifyAccount-mismatch')
      .should('be.visible')
      .and('contain', 'The account numbers do not match.');
  });

  // Test 4: Enter an invalid amount string and verify the invalid-amount validation error
  it('should display an error when an invalid amount is entered', function () {
    const bp = this.data.billPay;

    billPayPage.payBill({
      ...bp,
      verifyAccount: bp.payeeAccount,
      amount: bp.invalidAmount,
    });

    billPayPage
      .validationError('amount-invalid')
      .should('be.visible')
      .and('contain', 'Please enter a valid amount.');
  });
});
