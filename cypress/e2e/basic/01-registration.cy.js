describe('01 - User Registration', () => {
  beforeEach(() => {
    cy.fixture('testData').as('data');
    cy.visit('/register.htm');
  });

  it('should display the registration page and form fields', () => {
    cy.get('#rightPanel h1.title').should('contain', 'Signing up is easy!');
    cy.get('#customerForm').should('be.visible');
    cy.get('input[name="customer.firstName"]').should('be.visible');
    cy.get('input[name="customer.lastName"]').should('be.visible');
    cy.get('input[name="customer.username"]').should('be.visible');
    cy.get('input[name="customer.password"]').should('be.visible');
    cy.get('input[name="repeatedPassword"]').should('be.visible');
    cy.get('input[type="submit"][value="Register"]').should('be.visible');
  });

  it('should register a new user successfully with unique username', function () {
    const reg = this.data.registration;
    const uniqueUsername = `reg${String(Date.now()).slice(-6)}${Math.floor(100 + Math.random() * 900)}`;

    cy.get('input[name="customer.firstName"]').type(reg.firstName);
    cy.get('input[name="customer.lastName"]').type(reg.lastName);
    cy.get('input[name="customer.address.street"]').type(reg.street);
    cy.get('input[name="customer.address.city"]').type(reg.city);
    cy.get('input[name="customer.address.state"]').type(reg.state);
    cy.get('input[name="customer.address.zipCode"]').type(reg.zipCode);
    cy.get('input[name="customer.phoneNumber"]').type(reg.phoneNumber);
    cy.get('input[name="customer.ssn"]').type(reg.ssn);
    cy.get('input[name="customer.username"]').type(uniqueUsername);
    cy.get('input[name="customer.password"]').type(reg.password);
    cy.get('input[name="repeatedPassword"]').type(reg.password);

    cy.get('input[type="submit"][value="Register"]').click();

    cy.get('#rightPanel h1.title').should('contain', `Welcome ${uniqueUsername}`);
    cy.get('#rightPanel p').should(
      'contain',
      'Your account was created successfully. You are now logged in.'
    );
    cy.get('#leftPanel').should('contain', `Welcome ${reg.firstName} ${reg.lastName}`);
  });

  it('should display validation errors when submitting an empty registration form', () => {
    cy.get('input[type="submit"][value="Register"]').click();

    cy.get('#customerForm').should('contain', 'First name is required.');
    cy.get('#customerForm').should('contain', 'Last name is required.');
    cy.get('#customerForm').should('contain', 'Address is required.');
    cy.get('#customerForm').should('contain', 'City is required.');
    cy.get('#customerForm').should('contain', 'State is required.');
    cy.get('#customerForm').should('contain', 'Zip Code is required.');
    cy.get('#customerForm').should('contain', 'Social Security Number is required.');
    cy.get('#customerForm').should('contain', 'Username is required.');
    cy.get('#customerForm').should('contain', 'Password is required.');
    cy.get('#customerForm').should('contain', 'Password confirmation is required.');
  });

  it('should show an error when username is missing', function () {
    const reg = this.data.registration;

    cy.get('input[name="customer.firstName"]').type(reg.firstName);
    cy.get('input[name="customer.lastName"]').type(reg.lastName);
    cy.get('input[name="customer.address.street"]').type(reg.street);
    cy.get('input[name="customer.address.city"]').type(reg.city);
    cy.get('input[name="customer.address.state"]').type(reg.state);
    cy.get('input[name="customer.address.zipCode"]').type(reg.zipCode);
    cy.get('input[name="customer.ssn"]').type(reg.ssn);
    cy.get('input[name="customer.password"]').type(reg.password);
    cy.get('input[name="repeatedPassword"]').type(reg.password);

    cy.get('input[type="submit"][value="Register"]').click();

    cy.get('span.error').should('contain', 'Username is required.');
  });

  it('should show an error when password is missing', function () {
    const reg = this.data.registration;
    const uniqueUsername = `nopass${String(Date.now()).slice(-6)}`;

    cy.get('input[name="customer.firstName"]').type(reg.firstName);
    cy.get('input[name="customer.lastName"]').type(reg.lastName);
    cy.get('input[name="customer.address.street"]').type(reg.street);
    cy.get('input[name="customer.address.city"]').type(reg.city);
    cy.get('input[name="customer.address.state"]').type(reg.state);
    cy.get('input[name="customer.address.zipCode"]').type(reg.zipCode);
    cy.get('input[name="customer.ssn"]').type(reg.ssn);
    cy.get('input[name="customer.username"]').type(uniqueUsername);
    cy.get('input[name="repeatedPassword"]').type(reg.password);

    cy.get('input[type="submit"][value="Register"]').click();

    cy.get('span.error').should('contain', 'Password is required.');
  });

  it('should show an error when password and confirmation do not match', function () {
    const reg = this.data.registration;
    const uniqueUsername = `mis${String(Date.now()).slice(-6)}`;

    cy.get('input[name="customer.firstName"]').type(reg.firstName);
    cy.get('input[name="customer.lastName"]').type(reg.lastName);
    cy.get('input[name="customer.address.street"]').type(reg.street);
    cy.get('input[name="customer.address.city"]').type(reg.city);
    cy.get('input[name="customer.address.state"]').type(reg.state);
    cy.get('input[name="customer.address.zipCode"]').type(reg.zipCode);
    cy.get('input[name="customer.ssn"]').type(reg.ssn);
    cy.get('input[name="customer.username"]').type(uniqueUsername);
    cy.get('input[name="customer.password"]').type(reg.password);
    cy.get('input[name="repeatedPassword"]').type(reg.mismatchPassword);

    cy.get('input[type="submit"][value="Register"]').click();

    cy.get('span.error').should('contain', 'Passwords did not match.');
  });

  it('should prevent registration with a duplicate username', function () {
    const reg = this.data.registration;
    const duplicateUsername = `dup${String(Date.now()).slice(-6)}${Math.floor(10 + Math.random() * 90)}`;

    // First registration succeeds
    cy.registerUniqueUser({ username: duplicateUsername });
    cy.logout();

    // Second registration with the same username fails
    cy.visit('/register.htm');
    cy.get('input[name="customer.firstName"]').type(reg.firstName);
    cy.get('input[name="customer.lastName"]').type(reg.lastName);
    cy.get('input[name="customer.address.street"]').type(reg.street);
    cy.get('input[name="customer.address.city"]').type(reg.city);
    cy.get('input[name="customer.address.state"]').type(reg.state);
    cy.get('input[name="customer.address.zipCode"]').type(reg.zipCode);
    cy.get('input[name="customer.ssn"]').type(reg.ssn);
    cy.get('input[name="customer.username"]').type(duplicateUsername);
    cy.get('input[name="customer.password"]').type(reg.password);
    cy.get('input[name="repeatedPassword"]').type(reg.password);

    cy.get('input[type="submit"][value="Register"]').click();

    cy.get('span.error').should('contain', 'This username already exists.');
  });
});
