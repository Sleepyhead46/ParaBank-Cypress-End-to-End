const registerPage = require('../../pages/RegisterPage');

/**
 * E2E Test Suite (POM): 01 - User Registration
 *
 * Verifies the ParaBank user registration workflow (`/register.htm`) using `RegisterPage`, including:
 * - Rendering of all required registration form fields and submit button
 * - Successful account creation with a dynamically generated unique username
 * - Client/server validation errors for empty form, missing username, missing password,
 *   mismatched password confirmation, and duplicate username registration
 */
describe('01 - User Registration (POM)', () => {
  // Runs before each test to load fixture data and navigate to the registration page
  beforeEach(() => {
    // Alias fixture data as `@data` so `this.data` is available inside `function ()` callbacks
    cy.fixture('testData').as('data');
    registerPage.visit();
  });

  // Test 1: Verify the registration page heading, form container, and core input fields are visible
  it('should display the registration page and form fields', () => {
    registerPage.pageTitle.should('contain', 'Signing up is easy!');
    registerPage.customerForm.should('be.visible');
    registerPage.firstNameInput.should('be.visible');
    registerPage.lastNameInput.should('be.visible');
    registerPage.usernameInput.should('be.visible');
    registerPage.passwordInput.should('be.visible');
    registerPage.repeatedPasswordInput.should('be.visible');
    registerPage.registerButton.should('be.visible');
  });

  // Test 2: Complete registration with valid fixture data and a unique generated username
  it('should register a new user successfully with unique username', function () {
    const reg = this.data.registration;
    // Generate a unique username from timestamp + random digits to avoid server collisions
    const uniqueUsername = `reg${String(Date.now()).slice(-6)}${Math.floor(100 + Math.random() * 900)}`;

    // Fill all registration fields and submit via the Page Object
    registerPage.register({
      ...reg,
      username: uniqueUsername,
      repeatedPassword: reg.password,
    });

    // Verify welcome heading, confirmation message, and full name in the left sidebar
    registerPage.pageTitle.should('contain', `Welcome ${uniqueUsername}`);
    registerPage.rightPanelMessage.should(
      'contain',
      'Your account was created successfully. You are now logged in.'
    );
    registerPage.leftPanel.should('contain', `Welcome ${reg.firstName} ${reg.lastName}`);
  });

  // Test 3: Submit an empty registration form and verify all required-field errors appear
  it('should display validation errors when submitting an empty registration form', () => {
    registerPage.submit();

    const expectedErrors = [
      'First name is required.',
      'Last name is required.',
      'Address is required.',
      'City is required.',
      'State is required.',
      'Zip Code is required.',
      'Social Security Number is required.',
      'Username is required.',
      'Password is required.',
      'Password confirmation is required.',
    ];

    // Assert every mandatory field reports its validation error inside `#customerForm`
    expectedErrors.forEach((msg) => {
      registerPage.customerForm.should('contain', msg);
    });
  });

  // Test 4: Submit the form with all required fields except username
  it('should show an error when username is missing', function () {
    const reg = this.data.registration;

    // Omit `username` (undefined in `reg`) and optional `phoneNumber`
    registerPage.register({
      ...reg,
      phoneNumber: undefined,
      repeatedPassword: reg.password,
    });

    registerPage.errorMessages.should('contain', 'Username is required.');
  });

  // Test 5: Submit the form with all required fields except password
  it('should show an error when password is missing', function () {
    const reg = this.data.registration;
    const uniqueUsername = `nopass${String(Date.now()).slice(-6)}`;

    // Explicitly omit `password` while supplying confirmation password
    registerPage.register({
      ...reg,
      phoneNumber: undefined,
      username: uniqueUsername,
      password: undefined,
      repeatedPassword: reg.password,
    });

    registerPage.errorMessages.should('contain', 'Password is required.');
  });

  // Test 6: Submit the form when password and confirmation password do not match
  it('should show an error when password and confirmation do not match', function () {
    const reg = this.data.registration;
    const uniqueUsername = `mis${String(Date.now()).slice(-6)}`;

    // Supply `mismatchPassword` for `repeatedPassword` to trigger mismatch validation
    registerPage.register({
      ...reg,
      phoneNumber: undefined,
      username: uniqueUsername,
      repeatedPassword: reg.mismatchPassword,
    });

    registerPage.errorMessages.should('contain', 'Passwords did not match.');
  });

  // Test 7: Attempt to register using a username that already exists on the server
  it('should prevent registration with a duplicate username', function () {
    const reg = this.data.registration;
    const duplicateUsername = `dup${String(Date.now()).slice(-6)}${Math.floor(10 + Math.random() * 90)}`;

    // Create the initial user via custom command, then log out so we can re-attempt registration
    cy.registerUniqueUser({ username: duplicateUsername });
    cy.logout();

    // Re-visit registration and submit the exact same username
    registerPage.visit();
    registerPage.register({
      ...reg,
      phoneNumber: undefined,
      username: duplicateUsername,
      repeatedPassword: reg.password,
    });

    registerPage.errorMessages.should('contain', 'This username already exists.');
  });
});
