/**
 * Base Page Object (`BasePage`)
 *
 * Provides shared DOM element getters, navigation helpers, and session actions
 * inherited by all ParaBank page objects so common layout selectors are never duplicated.
 */
class BasePage {
  /** Left-hand sidebar container holding Customer Login or Account Services links. */
  get leftPanel() {
    return cy.get('#leftPanel');
  }

  /** Main content panel on the right side of the ParaBank layout. */
  get rightPanel() {
    return cy.get('#rightPanel');
  }

  /** Authenticated "Log Out" link inside the left navigation panel. */
  get logoutLink() {
    return cy.get('#leftPanel a[href*="logout.htm"]');
  }

  /**
   * Navigates to a ParaBank route relative to `baseUrl` in `cypress.config.js`.
   * @param {string} path - Relative URL path (e.g. '/overview.htm').
   */
  visit(path) {
    cy.visit(path);
  }

  /**
   * Clicks a named navigation link in the left-hand Account Services menu.
   * @param {string} label - Visible anchor text (e.g. 'Accounts Overview').
   */
  clickNavLink(label) {
    this.leftPanel.contains('a', label).click();
  }

  /**
   * Logs out of the active session via the left-panel link and waits for the login panel.
   */
  logout() {
    this.logoutLink.click();
    cy.get('#loginPanel').should('be.visible');
  }
}

module.exports = BasePage;
