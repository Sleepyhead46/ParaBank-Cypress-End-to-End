const BasePage = require('./BasePage');

/**
 * Page Object for the ParaBank Account Activity / Details page (`/activity.htm`).
 *
 * Encapsulates account metadata fields, the transaction history table,
 * and month/type filter controls.
 */
class AccountActivityPage extends BasePage {
  /** Container holding account summary fields (ID, type, balance, available balance). */
  get accountDetails() {
    return cy.get('#accountDetails');
  }

  /** Displayed numeric account ID. */
  get accountId() {
    return cy.get('#accountId');
  }

  /** Displayed account type (`CHECKING` or `SAVINGS`). */
  get accountType() {
    return cy.get('#accountType');
  }

  /** Displayed current account balance. */
  get balance() {
    return cy.get('#balance');
  }

  /** Displayed available balance. */
  get availableBalance() {
    return cy.get('#availableBalance');
  }

  /** Container wrapping the activity filter form and transaction table. */
  get accountActivity() {
    return cy.get('#accountActivity');
  }

  /** Transaction history `<table>`. */
  get transactionTable() {
    return cy.get('#transactionTable');
  }

  /** Body `<tr>` rows of the transaction history table. */
  get transactionRows() {
    return cy.get('#transactionTable tbody tr');
  }

  /** Month filter `<select>` dropdown. */
  get monthSelect() {
    return cy.get('select#month');
  }

  /** Transaction type filter `<select>` dropdown (`All`, `Credit`, `Debit`). */
  get transactionTypeSelect() {
    return cy.get('select#transactionType');
  }

  /** "Go" submit button for applying activity filters. */
  get goButton() {
    return cy.get('#activityForm input[type="submit"][value="Go"]');
  }

  /**
   * Navigates directly to a specific account's activity page.
   * @param {string} accountId - Numeric account ID.
   */
  visit(accountId) {
    super.visit(`/activity.htm?id=${accountId}`);
  }

  /**
   * Applies optional month and transaction type filters and submits the filter form.
   * @param {string} [month] - Month option label/value (e.g. 'All').
   * @param {string} [type] - Transaction type option (e.g. 'Debit').
   */
  filterTransactions(month, type) {
    if (month) {
      this.monthSelect.select(month);
    }
    if (type) {
      this.transactionTypeSelect.select(type);
    }
    this.goButton.click();
  }
}

module.exports = new AccountActivityPage();
