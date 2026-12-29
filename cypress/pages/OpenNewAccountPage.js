const BasePage = require('./BasePage');

/**
 * Page Object for the ParaBank Open New Account page (`/openaccount.htm`).
 *
 * Encapsulates account type selection, funding account dropdown, submission,
 * and confirmation/error panels.
 */
class OpenNewAccountPage extends BasePage {
  /** "Open New Account" form heading. */
  get pageTitle() {
    return cy.get('#openAccountForm h1.title');
  }

  /** Account type `<select>` dropdown (`0` = CHECKING, `1` = SAVINGS). */
  get accountTypeSelect() {
    return cy.get('select#type');
  }

  /** Funding source account `<select>` dropdown. */
  get fromAccountSelect() {
    return cy.get('#fromAccountId');
  }

  /** `<option>` elements inside the funding source dropdown. */
  get fromAccountOptions() {
    return cy.get('#fromAccountId option');
  }

  /** "Open New Account" action button. */
  get openAccountButton() {
    return cy.get('input[type="button"][value="Open New Account"]');
  }

  /** Confirmation container shown after a new account is opened. */
  get resultPanel() {
    return cy.get('#openAccountResult');
  }

  /** Confirmation heading ("Account Opened!"). */
  get resultTitle() {
    return cy.get('#openAccountResult h1.title');
  }

  /** Element displaying the newly created account's numeric ID. */
  get newAccountId() {
    return cy.get('#newAccountId');
  }

  /** Error container shown when account creation fails on the backend. */
  get errorPanel() {
    return cy.get('#openAccountError');
  }

  /** Error heading ("Error!"). */
  get errorTitle() {
    return cy.get('#openAccountError h1.title');
  }

  /**
   * Visits `/openaccount.htm`, waits for the funding accounts API to return HTTP 200,
   * and verifies at least one funding account option is populated before interaction.
   */
  visitWithAccountsWait() {
    cy.intercept('GET', '**/services_proxy/bank/customers/*/accounts').as('getAccounts');
    super.visit('/openaccount.htm');
    cy.wait('@getAccounts').its('response.statusCode').should('eq', 200);
    this.fromAccountOptions.should('have.length.at.least', 1);
  }

  /**
   * Selects the desired account type value (`"0"` or `"1"`).
   * @param {string} type - Account type option value.
   */
  selectAccountType(type) {
    this.accountTypeSelect.select(type);
  }

  /** Clicks the "Open New Account" button. */
  submit() {
    this.openAccountButton.click();
  }
}

module.exports = new OpenNewAccountPage();
