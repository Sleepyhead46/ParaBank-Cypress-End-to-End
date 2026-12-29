const BasePage = require('./BasePage');

/**
 * Page Object for the ParaBank Home / Login page (`/index.htm`).
 *
 * Encapsulates the Customer Login panel, credential inputs, authentication error elements,
 * and the `login()` action helper.
 */
class LoginPage extends BasePage {
  /** Login panel container visible when the user is unauthenticated. */
  get loginPanel() {
    return cy.get('#loginPanel');
  }

  /** Heading inside the left panel (displays "Customer Login" when logged out). */
  get leftPanelHeading() {
    return cy.get('#leftPanel h2');
  }

  /** Username input inside the login form. */
  get usernameInput() {
    return cy.get('form[name="login"] input[name="username"]');
  }

  /** Password input inside the login form. */
  get passwordInput() {
    return cy.get('form[name="login"] input[name="password"]');
  }

  /** "Log In" submit button. */
  get loginButton() {
    return cy.get('form[name="login"] input[type="submit"][value="Log In"]');
  }

  /** Error heading rendered in the right panel on failed login attempts. */
  get errorTitle() {
    return cy.get('#rightPanel h1.title');
  }

  /** Detailed error message paragraph rendered in the right panel on failed login. */
  get errorMessage() {
    return cy.get('#rightPanel p.error');
  }

  /** Navigates to the ParaBank home/login page (`/index.htm`). */
  visit() {
    super.visit('/index.htm');
  }

  /**
   * Types any provided credentials and submits the login form.
   * @param {string} [username] - Username to enter (skipped if falsy).
   * @param {string} [password] - Password to enter (skipped if falsy).
   */
  login(username, password) {
    if (username) {
      this.usernameInput.clear().type(username);
    }
    if (password) {
      this.passwordInput.clear().type(password);
    }
    this.loginButton.click();
  }
}

module.exports = new LoginPage();
