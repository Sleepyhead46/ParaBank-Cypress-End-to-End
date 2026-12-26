// Reusable Cypress custom commands for ParaBank E2E tests (Basic Suite)

/**
 * Generates a unique username to prevent duplicate-user collisions on the demo server.
 * @param {string} prefix
 * @returns {string}
 */
function buildUniqueUsername(prefix = 'qa') {
  const timePart = String(Date.now()).slice(-6);
  const randomPart = Math.floor(100 + Math.random() * 900);
  return `${prefix}${timePart}${randomPart}`;
}

/**
 * Registers a new user via the UI and returns the generated credentials.
 * Leaves the browser logged in as the newly created user.
 */
Cypress.Commands.add('registerUniqueUser', (overrides = {}) => {
  return cy.env(['testPassword']).then(({ testPassword }) => {
    return cy.fixture('testData').then((data) => {
      const reg = { ...data.registration, ...overrides };
      const username = overrides.username || buildUniqueUsername();
      const password = overrides.password || testPassword || reg.password;

      cy.visit('/register.htm');
      cy.get('input[name="customer.firstName"]').clear().type(reg.firstName);
      cy.get('input[name="customer.lastName"]').clear().type(reg.lastName);
      cy.get('input[name="customer.address.street"]').clear().type(reg.street);
      cy.get('input[name="customer.address.city"]').clear().type(reg.city);
      cy.get('input[name="customer.address.state"]').clear().type(reg.state);
      cy.get('input[name="customer.address.zipCode"]').clear().type(reg.zipCode);
      cy.get('input[name="customer.phoneNumber"]').clear().type(reg.phoneNumber);
      cy.get('input[name="customer.ssn"]').clear().type(reg.ssn);
      cy.get('input[name="customer.username"]').clear().type(username);
      cy.get('input[name="customer.password"]').clear().type(password);
      cy.get('input[name="repeatedPassword"]').clear().type(password);
      cy.get('input[type="submit"][value="Register"]').click();

      cy.get('#rightPanel h1.title').should('contain', `Welcome ${username}`);
      return cy.wrap({ username, password, ...reg });
    });
  });
});

/**
 * Logs in via the home page login form.
 */
Cypress.Commands.add('login', (username, password) => {
  cy.visit('/index.htm');
  if (username) {
    cy.get('form[name="login"] input[name="username"]').clear().type(username);
  }
  if (password) {
    cy.get('form[name="login"] input[name="password"]').clear().type(password);
  }
  cy.get('form[name="login"] input[type="submit"][value="Log In"]').click();
});

/**
 * Logs out of the current session using the left panel Log Out link.
 */
Cypress.Commands.add('logout', () => {
  cy.get('#leftPanel a[href*="logout.htm"]').click();
  cy.get('#loginPanel').should('be.visible');
});
