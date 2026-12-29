const BasePage = require('./BasePage');

/**
 * Page Object for the ParaBank User Registration page (`/register.htm`).
 *
 * Encapsulates all customer registration form inputs, validation error spans,
 * and helper methods to populate and submit registration forms.
 */
class RegisterPage extends BasePage {
  /** Heading inside the right panel (e.g. "Signing up is easy!" or "Welcome <user>"). */
  get pageTitle() {
    return cy.get('#rightPanel h1.title');
  }

  /** Confirmation or status paragraph displayed inside the right panel. */
  get rightPanelMessage() {
    return cy.get('#rightPanel p');
  }

  /** Main registration `<form>` element containing inputs and field-level error spans. */
  get customerForm() {
    return cy.get('#customerForm');
  }

  /** First name text input. */
  get firstNameInput() {
    return cy.get('input[name="customer.firstName"]');
  }

  /** Last name text input. */
  get lastNameInput() {
    return cy.get('input[name="customer.lastName"]');
  }

  /** Street address text input. */
  get streetInput() {
    return cy.get('input[name="customer.address.street"]');
  }

  /** City text input. */
  get cityInput() {
    return cy.get('input[name="customer.address.city"]');
  }

  /** State text input. */
  get stateInput() {
    return cy.get('input[name="customer.address.state"]');
  }

  /** Zip / postal code text input. */
  get zipCodeInput() {
    return cy.get('input[name="customer.address.zipCode"]');
  }

  /** Phone number text input. */
  get phoneInput() {
    return cy.get('input[name="customer.phoneNumber"]');
  }

  /** Social Security Number text input. */
  get ssnInput() {
    return cy.get('input[name="customer.ssn"]');
  }

  /** Desired username text input. */
  get usernameInput() {
    return cy.get('input[name="customer.username"]');
  }

  /** Password input. */
  get passwordInput() {
    return cy.get('input[name="customer.password"]');
  }

  /** Password confirmation input. */
  get repeatedPasswordInput() {
    return cy.get('input[name="repeatedPassword"]');
  }

  /** "Register" submit button. */
  get registerButton() {
    return cy.get('input[type="submit"][value="Register"]');
  }

  /** Validation error `<span>` elements rendered next to invalid registration fields. */
  get errorMessages() {
    return cy.get('span.error');
  }

  /** Navigates directly to the registration page (`/register.htm`). */
  visit() {
    super.visit('/register.htm');
  }

  /**
   * Populates any provided registration fields while skipping `undefined` or `null` keys,
   * making it easy to test partial/missing-field submissions.
   * @param {Object} details - Registration field values keyed by property name.
   */
  fillForm(details = {}) {
    const fieldMap = [
      ['firstName', () => this.firstNameInput],
      ['lastName', () => this.lastNameInput],
      ['street', () => this.streetInput],
      ['city', () => this.cityInput],
      ['state', () => this.stateInput],
      ['zipCode', () => this.zipCodeInput],
      ['phoneNumber', () => this.phoneInput],
      ['ssn', () => this.ssnInput],
      ['username', () => this.usernameInput],
      ['password', () => this.passwordInput],
      ['repeatedPassword', () => this.repeatedPasswordInput],
    ];

    fieldMap.forEach(([key, getInput]) => {
      if (details[key] !== undefined && details[key] !== null) {
        getInput().clear().type(details[key]);
      }
    });
  }

  /** Clicks the "Register" submit button. */
  submit() {
    this.registerButton.click();
  }

  /**
   * Fills out the registration form with `details` and submits it.
   * @param {Object} details - Registration field values.
   */
  register(details) {
    this.fillForm(details);
    this.submit();
  }
}

module.exports = new RegisterPage();
