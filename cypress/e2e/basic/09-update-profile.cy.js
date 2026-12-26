describe('09 - Update Contact Info / Profile', () => {
  beforeEach(() => {
    cy.fixture('testData').as('data');
    cy.registerUniqueUser();

    cy.intercept('GET', '**/services_proxy/bank/customers/*').as('getCustomer');
    cy.visit('/updateprofile.htm');
    cy.wait('@getCustomer').its('response.statusCode').should('eq', 200);
    // Wait for customer fields to be populated by AJAX before editing
    cy.get('input[name="customer.firstName"]').should('not.have.value', '');
  });

  it('should update customer name, address, and phone number and persist changes', function () {
    const profile = this.data.profile;

    cy.intercept('POST', '**/services_proxy/bank/customers/update/*').as('updateCustomer');

    cy.get('input[name="customer.firstName"]').clear().type(profile.updatedFirstName);
    cy.get('input[name="customer.lastName"]').clear().type(profile.updatedLastName);
    cy.get('input[name="customer.address.street"]').clear().type(profile.updatedStreet);
    cy.get('input[name="customer.address.city"]').clear().type(profile.updatedCity);
    cy.get('input[name="customer.address.state"]').clear().type(profile.updatedState);
    cy.get('input[name="customer.address.zipCode"]').clear().type(profile.updatedZipCode);
    cy.get('input[name="customer.phoneNumber"]').clear().type(profile.updatedPhone);

    cy.get('input[type="button"][value="Update Profile"]').click();

    cy.wait('@updateCustomer').its('response.statusCode').should('eq', 200);
    cy.get('#updateProfileResult').should('be.visible');
    cy.get('#updateProfileResult h1.title').should('contain', 'Profile Updated');

    // Revisit profile page to verify updated values persisted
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

  it('should show validation errors when required profile fields are cleared', () => {
    cy.get('input[name="customer.firstName"]').clear();
    cy.get('input[name="customer.address.street"]').clear();
    cy.get('input[type="button"][value="Update Profile"]').click();

    cy.get('#firstName-error').should('be.visible').and('contain', 'First name is required.');
    cy.get('#street-error').should('be.visible').and('contain', 'Address is required.');
  });
});
