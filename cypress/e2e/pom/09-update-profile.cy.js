const updateProfilePage = require('../../pages/UpdateProfilePage');

/**
 * E2E Test Suite (POM): 09 - Update Contact Info / Profile
 *
 * Verifies updating customer profile details (`/updateprofile.htm`) using `UpdateProfilePage`:
 * - Waiting for existing customer data to load via AJAX before editing
 * - Updating name, address, and phone number and confirming persistence across page reload
 * - Displaying validation errors when required fields (first name, street address) are cleared
 */
describe('09 - Update Contact Info / Profile (POM)', () => {
  // Runs before each test: load fixture data, register a user, and wait for profile form population
  beforeEach(() => {
    cy.fixture('testData').as('data');
    cy.registerUniqueUser();
    updateProfilePage.visitWithCustomerWait();
  });

  // Test 1: Update all profile fields, submit, and reload `/updateprofile.htm` to confirm persistence
  it('should update customer name, address, and phone number and persist changes', function () {
    const profile = this.data.profile;

    cy.intercept('POST', '**/services_proxy/bank/customers/update/*').as('updateCustomer');

    updateProfilePage.updateProfile(profile);

    // Confirm HTTP 200 and "Profile Updated" confirmation panel
    cy.wait('@updateCustomer').its('response.statusCode').should('eq', 200);
    updateProfilePage.resultPanel.should('be.visible');
    updateProfilePage.resultTitle.should('contain', 'Profile Updated');

    // Revisit the profile page and verify all updated values persisted on the backend
    updateProfilePage.visitWithCustomerWait();
    updateProfilePage.firstNameInput.should('have.value', profile.updatedFirstName);
    updateProfilePage.lastNameInput.should('have.value', profile.updatedLastName);
    updateProfilePage.streetInput.should('have.value', profile.updatedStreet);
    updateProfilePage.cityInput.should('have.value', profile.updatedCity);
    updateProfilePage.stateInput.should('have.value', profile.updatedState);
    updateProfilePage.zipCodeInput.should('have.value', profile.updatedZipCode);
    updateProfilePage.phoneInput.should('have.value', profile.updatedPhone);
  });

  // Test 2: Clear required fields and verify client-side validation messages appear
  it('should show validation errors when required profile fields are cleared', () => {
    updateProfilePage.firstNameInput.clear();
    updateProfilePage.streetInput.clear();
    updateProfilePage.submit();

    updateProfilePage.firstNameError.should('be.visible').and('contain', 'First name is required.');
    updateProfilePage.streetError.should('be.visible').and('contain', 'Address is required.');
  });
});
