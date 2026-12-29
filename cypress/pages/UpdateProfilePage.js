const BasePage = require('./BasePage');

/**
 * Page Object for the ParaBank Update Contact Info / Profile page (`/updateprofile.htm`).
 *
 * Encapsulates customer profile inputs, AJAX load synchronization, update confirmation,
 * and client-side validation error elements.
 */
class UpdateProfilePage extends BasePage {
  /** "Update Profile" page heading. */
  get pageTitle() {
    return cy.get('#updateProfileForm h1.title');
  }

  /** Customer first name input. */
  get firstNameInput() {
    return cy.get('input[name="customer.firstName"]');
  }

  /** Customer last name input. */
  get lastNameInput() {
    return cy.get('input[name="customer.lastName"]');
  }

  /** Customer street address input. */
  get streetInput() {
    return cy.get('input[name="customer.address.street"]');
  }

  /** Customer city input. */
  get cityInput() {
    return cy.get('input[name="customer.address.city"]');
  }

  /** Customer state input. */
  get stateInput() {
    return cy.get('input[name="customer.address.state"]');
  }

  /** Customer zip code input. */
  get zipCodeInput() {
    return cy.get('input[name="customer.address.zipCode"]');
  }

  /** Customer phone number input. */
  get phoneInput() {
    return cy.get('input[name="customer.phoneNumber"]');
  }

  /** "Update Profile" button. */
  get updateProfileButton() {
    return cy.get('input[type="button"][value="Update Profile"]');
  }

  /** Confirmation container shown after profile changes are saved. */
  get resultPanel() {
    return cy.get('#updateProfileResult');
  }

  /** Confirmation heading ("Profile Updated"). */
  get resultTitle() {
    return cy.get('#updateProfileResult h1.title');
  }

  /** Validation error element for missing first name. */
  get firstNameError() {
    return cy.get('#firstName-error');
  }

  /** Validation error element for missing street address. */
  get streetError() {
    return cy.get('#street-error');
  }

  /**
   * Visits `/updateprofile.htm`, waits for the customer profile GET request to succeed,
   * and ensures the form is populated by AJAX before any edits occur.
   */
  visitWithCustomerWait() {
    cy.intercept('GET', '**/services_proxy/bank/customers/*').as('getCustomer');
    super.visit('/updateprofile.htm');
    cy.wait('@getCustomer').its('response.statusCode').should('eq', 200);
    this.firstNameInput.should('not.have.value', '');
  }

  /**
   * Clears and types any provided updated profile fields.
   * @param {Object} profile - Profile fields matching `testData.json` `profile` keys.
   */
  fillProfile(profile = {}) {
    const fieldMap = [
      ['updatedFirstName', () => this.firstNameInput],
      ['updatedLastName', () => this.lastNameInput],
      ['updatedStreet', () => this.streetInput],
      ['updatedCity', () => this.cityInput],
      ['updatedState', () => this.stateInput],
      ['updatedZipCode', () => this.zipCodeInput],
      ['updatedPhone', () => this.phoneInput],
    ];

    fieldMap.forEach(([key, getInput]) => {
      if (profile[key] !== undefined && profile[key] !== null) {
        getInput().clear().type(profile[key]);
      }
    });
  }

  /** Clicks the "Update Profile" button. */
  submit() {
    this.updateProfileButton.click();
  }

  /**
   * Populates updated profile fields and submits the form.
   * @param {Object} profile - Updated profile data.
   */
  updateProfile(profile) {
    this.fillProfile(profile);
    this.submit();
  }
}

module.exports = new UpdateProfilePage();
