/**
 * E2E Test Suite: 01 - User Registration
 *
 * Verifies the ParaBank user registration workflow (`/register.htm`), including:
 * - Rendering of all required registration form fields and submit button
 * - Successful account creation with a dynamically generated unique username
 * - Client/server validation errors for empty form, missing username, missing password,
 *   mismatched password confirmation, and duplicate username registration
 */
describe('01 - User Registration', () => {
  // Runs before each `it` test block to ensure a clean starting state
  beforeEach(() => {
    // Load test fixture data from `cypress/fixtures/testData.json` and alias it as `@data`
    // (accessible via `this.data` inside regular `function ()` test callbacks)
    cy.fixture('testData').as('data');
    // Navigate to the ParaBank registration page relative to `baseUrl`
    cy.visit('/register.htm');
  });

  // Test 1: Verify the registration page heading, form container, and key input fields are visible
  it('should display the registration page and form fields', () => {
    // Assert the right-panel title confirms we are on the registration page
    cy.get('#rightPanel h1.title').should('contain', 'Signing up is easy!');
    // Verify the registration form and core input controls are rendered and visible
    cy.get('#customerForm').should('be.visible');
    cy.get('input[name="customer.firstName"]').should('be.visible');
    cy.get('input[name="customer.lastName"]').should('be.visible');
    cy.get('input[name="customer.username"]').should('be.visible');
    cy.get('input[name="customer.password"]').should('be.visible');
    cy.get('input[name="repeatedPassword"]').should('be.visible');
    cy.get('input[type="submit"][value="Register"]').should('be.visible');
  });

  // Test 2: Complete registration with valid data and a unique username
  // Uses `function ()` instead of an arrow function so `this.data` from the fixture alias is bound
  it('should register a new user successfully with unique username', function () {
    const reg = this.data.registration;
    // Generate a unique username using the last 6 digits of the timestamp + a 3-digit random number
    // so repeated test runs do not collide with existing users
    const uniqueUsername = `reg${String(Date.now()).slice(-6)}${Math.floor(100 + Math.random() * 900)}`;

    // Fill out all personal, address, SSN, and credential fields from fixture data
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

    // Submit the registration form
    cy.get('input[type="submit"][value="Register"]').click();

    // Verify welcome heading, success message, and logged-in user's full name in the left panel
    cy.get('#rightPanel h1.title').should('contain', `Welcome ${uniqueUsername}`);
    cy.get('#rightPanel p').should(
      'contain',
      'Your account was created successfully. You are now logged in.'
    );
    cy.get('#leftPanel').should('contain', `Welcome ${reg.firstName} ${reg.lastName}`);
  });

  // Test 3: Submit an empty form and verify all required-field validation messages appear
  it('should display validation errors when submitting an empty registration form', () => {
    // Click Register without filling any fields
    cy.get('input[type="submit"][value="Register"]').click();

    // Assert every mandatory field reports its corresponding validation error inside `#customerForm`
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

  // Test 4: Submit the form with all required fields except username
  it('should show an error when username is missing', function () {
    const reg = this.data.registration;

    // Populate all required fields while intentionally omitting `customer.username`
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

    // Assert the username validation error is displayed
    cy.get('span.error').should('contain', 'Username is required.');
  });

  // Test 5: Submit the form with all required fields except password
  it('should show an error when password is missing', function () {
    const reg = this.data.registration;
    const uniqueUsername = `nopass${String(Date.now()).slice(-6)}`;

    // Populate all required fields while intentionally omitting `customer.password`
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

    // Assert the password validation error is displayed
    cy.get('span.error').should('contain', 'Password is required.');
  });

  // Test 6: Submit the form when password and repeatedPassword do not match
  it('should show an error when password and confirmation do not match', function () {
    const reg = this.data.registration;
    const uniqueUsername = `mis${String(Date.now()).slice(-6)}`;

    // Enter valid details, but supply `mismatchPassword` in the confirmation field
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

    // Assert the password mismatch error is displayed
    cy.get('span.error').should('contain', 'Passwords did not match.');
  });

  // Test 7: Attempt to register using a username that already exists
  it('should prevent registration with a duplicate username', function () {
    const reg = this.data.registration;
    const duplicateUsername = `dup${String(Date.now()).slice(-6)}${Math.floor(10 + Math.random() * 90)}`;

    // First registration succeeds via custom command, then log out so we can register again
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

    // Assert the duplicate username error is displayed
    cy.get('span.error').should('contain', 'This username already exists.');
  });
});
