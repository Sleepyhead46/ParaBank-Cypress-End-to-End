const BasePage = require('./BasePage');

/**
 * Page Object for the ParaBank Bill Payment Service page (`/billpay.htm`).
 *
 * Encapsulates payee address/account inputs, client-side validation error elements,
 * payment confirmation fields, and form submission helpers.
 */
class BillPayPage extends BasePage {
  /** "Bill Payment Service" page heading. */
  get pageTitle() {
    return cy.get('#billpayForm h1.title');
  }

  /** Payee name input. */
  get payeeNameInput() {
    return cy.get('input[name="payee.name"]');
  }

  /** Payee street address input. */
  get streetInput() {
    return cy.get('input[name="payee.address.street"]');
  }

  /** Payee city input. */
  get cityInput() {
    return cy.get('input[name="payee.address.city"]');
  }

  /** Payee state input. */
  get stateInput() {
    return cy.get('input[name="payee.address.state"]');
  }

  /** Payee zip code input. */
  get zipCodeInput() {
    return cy.get('input[name="payee.address.zipCode"]');
  }

  /** Payee phone number input. */
  get phoneInput() {
    return cy.get('input[name="payee.phoneNumber"]');
  }

  /** Payee account number input. */
  get accountNumberInput() {
    return cy.get('input[name="payee.accountNumber"]');
  }

  /** Payee account verification input. */
  get verifyAccountInput() {
    return cy.get('input[name="verifyAccount"]');
  }

  /** Payment amount input. */
  get amountInput() {
    return cy.get('input[name="amount"]');
  }

  /** "Send Payment" button. */
  get sendPaymentButton() {
    return cy.get('input[type="button"][value="Send Payment"]');
  }

  /** Confirmation container displayed after a successful bill payment. */
  get resultPanel() {
    return cy.get('#billpayResult');
  }

  /** Confirmation heading ("Bill Payment Complete"). */
  get resultTitle() {
    return cy.get('#billpayResult h1.title');
  }

  /** Payee name shown on the payment confirmation screen. */
  get payeeNameResult() {
    return cy.get('#payeeName');
  }

  /** Payment amount shown on the payment confirmation screen. */
  get amountResult() {
    return cy.get('#amount');
  }

  /**
   * Returns a client-side validation error element by its `#validationModel-<key>` suffix.
   * @param {string} key - Validation model key (e.g. 'name', 'verifyAccount-mismatch', 'amount-invalid').
   */
  validationError(key) {
    return cy.get(`#validationModel-${key}`);
  }

  /** Navigates to the Bill Payment page (`/billpay.htm`). */
  visit() {
    super.visit('/billpay.htm');
  }

  /**
   * Populates any provided bill payment fields while skipping `undefined` or `null` keys.
   * @param {Object} details - Payee and payment field values.
   */
  fillForm(details = {}) {
    const fieldMap = [
      ['payeeName', () => this.payeeNameInput],
      ['street', () => this.streetInput],
      ['city', () => this.cityInput],
      ['state', () => this.stateInput],
      ['zipCode', () => this.zipCodeInput],
      ['phoneNumber', () => this.phoneInput],
      ['payeeAccount', () => this.accountNumberInput],
      ['verifyAccount', () => this.verifyAccountInput],
      ['amount', () => this.amountInput],
    ];

    fieldMap.forEach(([key, getInput]) => {
      if (details[key] !== undefined && details[key] !== null) {
        getInput().clear().type(details[key]);
      }
    });
  }

  /** Clicks the "Send Payment" button. */
  submit() {
    this.sendPaymentButton.click();
  }

  /**
   * Fills the bill payment form with `details` and submits it.
   * @param {Object} details - Payee and payment field values.
   */
  payBill(details) {
    this.fillForm(details);
    this.submit();
  }
}

module.exports = new BillPayPage();
