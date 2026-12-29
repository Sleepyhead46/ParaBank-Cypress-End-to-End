const BasePage = require('./BasePage');

/**
 * Page Object for the ParaBank Find Transactions page (`/findtrans.htm`).
 *
 * Encapsulates account selection, search inputs/buttons for ID, Date, and Amount,
 * search results table, and field-level validation error messages.
 */
class FindTransactionsPage extends BasePage {
  /** "Find Transactions" page heading. */
  get pageTitle() {
    return cy.get('#formContainer h1.title');
  }

  /** Account `<select>` dropdown used to scope transaction searches. */
  get accountIdSelect() {
    return cy.get('#accountId');
  }

  /** Transaction ID search input. */
  get transactionIdInput() {
    return cy.get('#transactionId');
  }

  /** "Find Transactions" button for searching by Transaction ID. */
  get findByIdButton() {
    return cy.get('#findById');
  }

  /** Transaction Date (`MM-DD-YYYY`) search input. */
  get transactionDateInput() {
    return cy.get('#transactionDate');
  }

  /** "Find Transactions" button for searching by Date. */
  get findByDateButton() {
    return cy.get('#findByDate');
  }

  /** Transaction Amount search input. */
  get amountInput() {
    return cy.get('#amount');
  }

  /** "Find Transactions" button for searching by Amount. */
  get findByAmountButton() {
    return cy.get('#findByAmount');
  }

  /** Container wrapping the search results table. */
  get resultContainer() {
    return cy.get('#resultContainer');
  }

  /** Results `<table>` element. */
  get transactionTable() {
    return cy.get('#transactionTable');
  }

  /** Matching transaction `<tr>` rows inside the results table. */
  get transactionRows() {
    return cy.get('#transactionTable tbody tr');
  }

  /** Validation error element for invalid Transaction ID input. */
  get transactionIdError() {
    return cy.get('#transactionIdError');
  }

  /** Validation error element for invalid Date format input. */
  get transactionDateError() {
    return cy.get('#transactionDateError');
  }

  /** Validation error element for invalid Amount input. */
  get amountError() {
    return cy.get('#amountError');
  }

  /** Navigates to `/findtrans.htm`. */
  visit() {
    super.visit('/findtrans.htm');
  }

  /**
   * Selects the target account ID to search within.
   * @param {string} accountId - Numeric account ID.
   */
  selectAccount(accountId) {
    this.accountIdSelect.select(accountId);
  }

  /**
   * Searches for a transaction by its numeric ID.
   * @param {string} transactionId - Transaction ID to search.
   */
  searchById(transactionId) {
    this.transactionIdInput.clear().type(transactionId);
    this.findByIdButton.click();
  }

  /**
   * Searches for transactions by date (`MM-DD-YYYY`).
   * @param {string} dateString - Formatted date string.
   */
  searchByDate(dateString) {
    this.transactionDateInput.clear().type(dateString);
    this.findByDateButton.click();
  }

  /**
   * Searches for transactions by exact amount.
   * @param {string} amount - Payment/transaction amount.
   */
  searchByAmount(amount) {
    this.amountInput.clear().type(amount);
    this.findByAmountButton.click();
  }
}

module.exports = new FindTransactionsPage();
