/**
 * E2E Test Suite: 09 - Update Contact Info / Profile
 *
 * Verifies updating customer profile details (`/updateprofile.htm`), including:
 * - Waiting for existing customer data to load via AJAX before editing
 * - Updating name, address, and phone number and confirming persistence across page reload
 * - Displaying validation errors when required fields (first name, street address) are cleared
 */
describe('09 - Update Contact Info / Profile', () => {
  // Runs before each test: load fixture data, register a user, and wait for profile form population
  beforeEach(() => {
    cy.fixture('testData').as('data');
    cy.registerUniqueUser();

    // Intercept the GET request that loads the current customer's profile details
    cy.intercept('GET', '**/services_proxy/bank/customers/*').as('getCustomer');
    cy.visit('/updateprofile.htm');
    cy.wait('@getCustomer').its('response.statusCode').should('eq', 200);
    // Wait for customer fields to be populated by AJAX before editing
    cy.get('input[name="customer.firstName"]').should('not.have.value', '');
  });

  // Test 1: Update all profile fields, submit, and revisit the page to verify persistence
  it('should update customer name, address, and phone number and persist changes', function () {
    const profile = this.data.profile;

    // Intercept the POST request that saves updated customer information
    cy.intercept('POST', '**/services_proxy/bank/customers/update/*').as('updateCustomer');

    // Clear existing values and type updated profile data from fixture
    cy.get('input[name="customer.firstName"]').clear().type(profile.updatedFirstName);
    cy.get('input[name="customer.lastName"]').clear().type(profile.updatedLastName);
    cy.get('input[name="customer.address.street"]').clear().type(profile.updatedStreet);
    cy.get('input[name="customer.address.city"]').clear().type(profile.updatedCity);
    cy.get('input[name="customer.address.state"]').clear().type(profile.updatedState);
    cy.get('input[name="customer.address.zipCode"]').clear().type(profile.updatedZipCode);
    cy.get('input[name="customer.phoneNumber"]').clear().type(profile.updatedPhone);

    cy.get('input[type="button"][value="Update Profile"]').click();

    // Wait for HTTP 200 and verify the confirmation panel
    cy.wait('@updateCustomer').its('response.statusCode').should('eq', 200);
    cy.get('#updateProfileResult').should('be.visible');
    cy.get('#updateProfileResult h1.title').should('contain', 'Profile Updated');

    // Revisit profile page to verify updated values persisted in the backend
    cy.visit('/updateprofile.htm');
    cy.wait('@getCustomer');
    cy.get('input[name="customer.firstName"]').should('have.value', profile.updatedFirstName);
    cy.get('input[name="customer.lastName"]').should('have.value', profile.updatedLastName);
    cy.get('input[name="customer.address.street"]').should('have.value', profile.updatedStreet);
    cy.get('input[name="customer.address.city"]').should('have.value', profile.updatedCity);
    cy.get('input[name="customer.address.state"]').should('have.value', profile.updatedState);
    cy.get('input[name="customer.address.zipCode"]').should('have.value', profile.updatedZipCode);
    cy.get('input[name="customer.phoneNumber"]').should('have.value', profile.updatedPhone);
  });

  // Test 2: Clear required fields and verify client-side validation messages appear
  it('should show validation errors when required profile fields are cleared', () => {
    cy.get('input[name="customer.firstName"]').clear();
    cy.get('input[name="customer.address.street"]').clear();
    cy.get('input[type="button"][value="Update Profile"]').click();

    cy.get('#firstName-error').should('be.visible').and('contain', 'First name is required.');
    cy.get('#street-error').should('be.visible').and('contain', 'Address is required.');
  });
});
