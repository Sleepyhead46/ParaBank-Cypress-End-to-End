describe('02 - User Login', () => {
  let validUser;

  before(() => {
    // Create a dedicated test user so login tests never depend on pre-seeded demo DB state
    cy.registerUniqueUser().then((user) => {
      validUser = user;
      cy.logout();
    });
  });

  beforeEach(() => {
    cy.fixture('testData').as('data');
    cy.visit('/index.htm');
  });

  it('should login successfully with valid credentials', () => {
    cy.get('form[name="login"] input[name="username"]').type(validUser.username);
    cy.get('form[name="login"] input[name="password"]').type(validUser.password);
    cy.get('form[name="login"] input[type="submit"][value="Log In"]').click();

    cy.url().should('include', '/overview.htm');
    cy.get('#showOverview h1.title').should('contain', 'Accounts Overview');
    cy.get('#leftPanel').should('contain', 'Account Services');
    cy.get('#leftPanel a[href*="logout.htm"]').should('be.visible');
  });

  it('should display an error message for an invalid username', function () {
    cy.get('form[name="login"] input[name="username"]').type(this.data.login.invalidUsername);
    cy.get('form[name="login"] input[name="password"]').type(validUser.password);
    cy.get('form[name="login"] input[type="submit"][value="Log In"]').click();

    cy.get('#rightPanel h1.title').should('contain', 'Error!');
    cy.get('#rightPanel p.error')
      .should('be.visible')
      .invoke('text')
      .should(
        'match',
        /An internal error has occurred and has been logged\.|The username and password could not be verified\./
      );
  });

  it('should display an error message for an invalid password', function () {
    cy.get('form[name="login"] input[name="username"]').type(validUser.username);
    cy.get('form[name="login"] input[name="password"]').type(this.data.login.invalidPassword);
    cy.get('form[name="login"] input[type="submit"][value="Log In"]').click();

    cy.get('#rightPanel h1.title').should('contain', 'Error!');
    cy.get('#rightPanel p.error')
      .should('be.visible')
      .invoke('text')
      .should(
        'match',
        /An internal error has occurred and has been logged\.|The username and password could not be verified\./
      );
  });

  it('should display an error message when submitting an empty login form', function () {
    cy.get('form[name="login"] input[type="submit"][value="Log In"]').click();

    cy.get('#rightPanel h1.title').should('contain', 'Error!');
    cy.get('#rightPanel p.error').should('contain', this.data.login.emptyMessage);
  });
});
