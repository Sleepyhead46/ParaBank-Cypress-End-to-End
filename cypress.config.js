const { defineConfig } = require('cypress');

module.exports = defineConfig({
  e2e: {
    baseUrl: 'https://parabank.parasoft.com/parabank',
    specPattern: 'cypress/e2e/basic/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    fixturesFolder: 'cypress/fixtures',
    screenshotsFolder: 'screenshots',
    viewportWidth: 1280,
    viewportHeight: 720,
    defaultCommandTimeout: 10000,
    pageLoadTimeout: 30000,
    requestTimeout: 15000,
    responseTimeout: 30000,
    screenshotOnRunFailure: true,
    chromeWebSecurity: false,
    setupNodeEvents(on, config) {
      // Node event listeners can be registered here
      return config;
    },
  },
  reporter: 'mochawesome',
  reporterOptions: {
    reportDir: 'reports/json',
    overwrite: false,
    html: false,
    json: true,
    charts: true,
    reportPageTitle: 'ParaBank Cypress E2E Test Report',
  },
  env: {
    // Override via CYPRESS_testUsername / CYPRESS_testPassword or CLI --env
    testUsername: process.env.PARABANK_USERNAME || '',
    testPassword: process.env.PARABANK_PASSWORD || 'DemoPass123!',
  },
});
