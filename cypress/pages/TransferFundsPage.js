const BasePage = require('./BasePage');

/**
 * Page Object for the ParaBank Transfer Funds page (`/transfer.htm`).
 *
 * Encapsulates amount input, source/destination account dropdowns,
 * confirmation summary fields, and error panel selectors.
 */
class TransferFundsPage extends BasePage {
  /** "Transfer Funds" page heading. */
  get pageTitle() {
    return cy.get('#showForm h1.title');
  }

  /** Transfer amount text input. */
  get amountInput() {
    return cy.get('#amount');
  }

  /** Source account `<select>` dropdown. */
  get fromAccountSelect() {
    return cy.get('#fromAccountId');
  }

  /** `<option>` elements inside the source account dropdown. */
  get fromAccountOptions() {
    return cy.get('#fromAccountId option');
  }

  /** Destination account `<select>` dropdown. */
  get toAccountSelect() {
    return cy.get('#toAccountId');
  }

  /** "Transfer" submit button. */
  get transferButton() {
    return cy.get('#transferForm input[type="submit"][value="Transfer"]');
  }

  /** Confirmation container shown after a successful transfer. */
  get resultPanel() {
    return cy.get('#showResult');
  }

  /** Confirmation heading ("Transfer Complete!"). */
  get resultTitle() {
    return cy.get('#showResult h1.title');
  }

  /** Element displaying the transferred amount on the confirmation screen. */
  get amountResult() {
    return cy.get('#amountResult');
  }

  /** Element displaying the source account ID on the confirmation screen. */
  get fromAccountResult() {
    return cy.get('#fromAccountIdResult');
  }

  /** Element displaying the destination account ID on the confirmation screen. */
  get toAccountResult() {
    return cy.get('#toAccountIdResult');
  }

  /** Error container shown when a transfer fails. */
  get errorPanel() {
    return cy.get('#showError');
  }

  /** Error heading ("Error!"). */
  get errorTitle() {
    return cy.get('#showError h1.title');
  }

  /**
   * Visits `/transfer.htm`, waits for the accounts list API, and ensures at least
   * `minAccounts` options are loaded in `#fromAccountId` before interacting.
   * @param {number} [minAccounts=2] - Minimum expected account options.
   */
  visitWithAccountsWait(minAccounts = 2) {
    cy.intercept('GET', '**/services_proxy/bank/customers/*/accounts').as('getAccounts');
    super.visit('/transfer.htm');
    cy.wait('@getAccounts');
    this.fromAccountOptions.should('have.length.at.least', minAccounts);
  }

  /**
   * Fills transfer details and submits the transfer form.
   * @param {string} [amount] - Amount to transfer.
   * @param {string} [fromAccountId] - Source account ID.
   * @param {string} [toAccountId] - Destination account ID.
   */
  transfer(amount, fromAccountId, toAccountId) {
    if (amount !== undefined && amount !== null) {
      this.amountInput.clear().type(amount);
    }
    if (fromAccountId) {
      this.fromAccountSelect.select(fromAccountId);
    }
    if (toAccountId) {
      this.toAccountSelect.select(toAccountId);
    }
    this.transferButton.click();
  }
}

module.exports = new TransferFundsPage();
