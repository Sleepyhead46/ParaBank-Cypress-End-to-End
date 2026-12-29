/**
 * E2E Test Suite: 03 - Account Overview
 *
 * Verifies the Accounts Overview page (`/overview.htm`) and primary left-hand navigation:
 * - Page title, account table visibility, and expected column headers
 * - Account row formatting (numeric account ID, currency balances) and Total summary row
 * - Navigation across all major banking sections from the left menu
 */
describe('03 - Account Overview', () => {
  // Runs before each test: register a fresh user, intercept the accounts API, and load `/overview.htm`
  beforeEach(() => {
    // Register and log in as a new unique user so the test has an isolated account
    cy.registerUniqueUser();
    // Spy on the backend GET request that populates the accounts table
    cy.intercept('GET', '**/services_proxy/bank/customers/*/accounts').as('getAccounts');
    // Visit the Accounts Overview page
    cy.visit('/overview.htm');
    // Wait for the accounts API call to complete with HTTP 200 before running assertions
    cy.wait('@getAccounts').its('response.statusCode').should('eq', 200);
  });

  // Test 1: Verify the page title, table visibility, and exact column headers
  it('should display the Accounts Overview page and table headers', () => {
    cy.get('#showOverview h1.title').should('contain', 'Accounts Overview');
    cy.get('#accountTable').should('be.visible');
    // Check each table header column by 0-based index
    cy.get('#accountTable thead th').eq(0).should('contain', 'Account');
    cy.get('#accountTable thead th').eq(1).should('contain', 'Balance*');
    cy.get('#accountTable thead th').eq(2).should('contain', 'Available Amount');
  });

  // Test 2: Verify the account data row format and the Total row at the bottom of the table
  it('should display account number, balance, available amount, and total row', () => {
    // At least 2 rows must exist: at least one account row plus the Total summary row
    cy.get('#accountTable tbody tr').should('have.length.at.least', 2);
    // First row contains the default account created upon registration
    cy.get('#accountTable tbody tr')
      .first()
      .within(() => {
        // Column 0: Account link text should be purely numeric
        cy.get('td').eq(0).find('a').invoke('text').should('match', /^\d+$/);
        // Column 1: Balance should match currency format (optional minus sign, $, digits, 2 decimals)
        cy.get('td').eq(1).invoke('text').should('match', /^-?\$\d+\.\d{2}$/);
        // Column 2: Available Amount should match positive currency format
        cy.get('td').eq(2).invoke('text').should('match', /^\$\d+\.\d{2}$/);
      });

    // Last row displays the Total label and aggregated balance
    cy.get('#accountTable tbody tr').last().should('contain', 'Total');
  });

  // Test 3: Verify each link in the left-hand Account Services menu navigates to the right page
  it('should navigate between banking sections from the left menu', () => {
    // Navigate to Open New Account and verify URL and page heading
    cy.get('#leftPanel').contains('a', 'Open New Account').click();
    cy.url().should('include', '/openaccount.htm');
    cy.get('#openAccountForm h1.title').should('contain', 'Open New Account');

    // Navigate to Transfer Funds and verify URL and page heading
    cy.get('#leftPanel').contains('a', 'Transfer Funds').click();
    cy.url().should('include', '/transfer.htm');
    cy.get('#showForm h1.title').should('contain', 'Transfer Funds');

    // Navigate to Bill Pay and verify URL and page heading
    cy.get('#leftPanel').contains('a', 'Bill Pay').click();
    cy.url().should('include', '/billpay.htm');
    cy.get('#billpayForm h1.title').should('contain', 'Bill Payment Service');

    // Navigate to Find Transactions and verify URL and page heading
    cy.get('#leftPanel').contains('a', 'Find Transactions').click();
    cy.url().should('include', '/findtrans.htm');
    cy.get('#formContainer h1.title').should('contain', 'Find Transactions');

    // Navigate to Update Contact Info and verify URL and page heading
    cy.get('#leftPanel').contains('a', 'Update Contact Info').click();
    cy.url().should('include', '/updateprofile.htm');
    cy.get('#updateProfileForm h1.title').should('contain', 'Update Profile');

    // Navigate back to Accounts Overview and verify URL and page heading
    cy.get('#leftPanel').contains('a', 'Accounts Overview').click();
    cy.url().should('include', '/overview.htm');
    cy.get('#showOverview h1.title').should('contain', 'Accounts Overview');
  });
});
