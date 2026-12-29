const BasePage = require('./BasePage');

/**
 * Page Object for the ParaBank Accounts Overview page (`/overview.htm`).
 *
 * Encapsulates the accounts summary table, its headers and rows, and helpers
 * for waiting on the accounts API and selecting specific accounts.
 */
class AccountsOverviewPage extends BasePage {
  /** "Accounts Overview" page heading. */
  get pageTitle() {
    return cy.get('#showOverview h1.title');
  }

  /** Main accounts summary `<table>`. */
  get accountTable() {
    return cy.get('#accountTable');
  }

  /** Column header `<th>` elements of the accounts table. */
  get tableHeaders() {
    return cy.get('#accountTable thead th');
  }

  /** Body `<tr>` rows (account rows plus the final "Total" summary row). */
  get tableRows() {
    return cy.get('#accountTable tbody tr');
  }

  /** Table `<tbody>` container for asserting presence of account IDs. */
  get tableBody() {
    return cy.get('#accountTable tbody');
  }

  /**
   * Intercepts the backend accounts fetch, visits `/overview.htm`, and returns
   * the `cy.wait('@getAccounts')` chainable so callers can assert status or proceed safely.
   */
  visitWithAccountsWait() {
    cy.intercept('GET', '**/services_proxy/bank/customers/*/accounts').as('getAccounts');
    super.visit('/overview.htm');
    return cy.wait('@getAccounts');
  }

  /**
   * Clicks an account ID link in the accounts table to open its Activity page.
   * @param {string} accountId - Numeric account ID to open.
   */
  clickAccount(accountId) {
    this.tableRows.find('a').contains(accountId).click();
  }

  /**
   * Returns the `<tr>` row corresponding to the given account ID.
   * @param {string} accountId - Numeric account ID to locate.
   */
  getAccountRow(accountId) {
    return this.tableRows.contains('a', accountId).parents('tr');
  }
}

module.exports = new AccountsOverviewPage();
