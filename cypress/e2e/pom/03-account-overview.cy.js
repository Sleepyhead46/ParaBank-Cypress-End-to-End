const accountsOverviewPage = require('../../pages/AccountsOverviewPage');
const openNewAccountPage = require('../../pages/OpenNewAccountPage');
const transferFundsPage = require('../../pages/TransferFundsPage');
const billPayPage = require('../../pages/BillPayPage');
const findTransactionsPage = require('../../pages/FindTransactionsPage');
const updateProfilePage = require('../../pages/UpdateProfilePage');

/**
 * E2E Test Suite (POM): 03 - Account Overview
 *
 * Verifies the Accounts Overview page (`/overview.htm`) and left-panel navigation using Page Objects:
 * - Page title, account table visibility, and expected column headers
 * - Account row formatting (numeric account ID, currency balances) and Total summary row
 * - Navigation across all major Account Services pages from the left sidebar
 */
describe('03 - Account Overview (POM)', () => {
  // Runs before each test: register a fresh user and wait for `/overview.htm` accounts API (HTTP 200)
  beforeEach(() => {
    cy.registerUniqueUser();
    accountsOverviewPage.visitWithAccountsWait().its('response.statusCode').should('eq', 200);
  });

  // Test 1: Verify the Accounts Overview heading, table visibility, and column headers
  it('should display the Accounts Overview page and table headers', () => {
    accountsOverviewPage.pageTitle.should('contain', 'Accounts Overview');
    accountsOverviewPage.accountTable.should('be.visible');
    accountsOverviewPage.tableHeaders.eq(0).should('contain', 'Account');
    accountsOverviewPage.tableHeaders.eq(1).should('contain', 'Balance*');
    accountsOverviewPage.tableHeaders.eq(2).should('contain', 'Available Amount');
  });

  // Test 2: Verify the account row format (ID, Balance, Available Amount) and Total summary row
  it('should display account number, balance, available amount, and total row', () => {
    // Expect at least one account row plus the Total summary row
    accountsOverviewPage.tableRows.should('have.length.at.least', 2);
    accountsOverviewPage.tableRows
      .first()
      .within(() => {
        // Column 0: Numeric account ID link
        cy.get('td').eq(0).find('a').invoke('text').should('match', /^\d+$/);
        // Column 1: Balance in currency format (optional minus sign)
        cy.get('td').eq(1).invoke('text').should('match', /^-?\$\d+\.\d{2}$/);
        // Column 2: Available Amount in positive currency format
        cy.get('td').eq(2).invoke('text').should('match', /^\$\d+\.\d{2}$/);
      });

    // Final row displays the aggregated Total label
    accountsOverviewPage.tableRows.last().should('contain', 'Total');
  });

  // Test 3: Verify each left-panel Account Services link navigates to the expected URL and heading
  it('should navigate between banking sections from the left menu', () => {
    const navAssertions = [
      ['Open New Account', '/openaccount.htm', () => openNewAccountPage.pageTitle, 'Open New Account'],
      ['Transfer Funds', '/transfer.htm', () => transferFundsPage.pageTitle, 'Transfer Funds'],
      ['Bill Pay', '/billpay.htm', () => billPayPage.pageTitle, 'Bill Payment Service'],
      ['Find Transactions', '/findtrans.htm', () => findTransactionsPage.pageTitle, 'Find Transactions'],
      ['Update Contact Info', '/updateprofile.htm', () => updateProfilePage.pageTitle, 'Update Profile'],
      ['Accounts Overview', '/overview.htm', () => accountsOverviewPage.pageTitle, 'Accounts Overview'],
    ];

    navAssertions.forEach(([linkLabel, expectedUrl, getTitle, expectedTitle]) => {
      accountsOverviewPage.clickNavLink(linkLabel);
      cy.url().should('include', expectedUrl);
      getTitle().should('contain', expectedTitle);
    });
  });
});
