/**
 * E2E Test Suite: 08 - Find Transactions
 *
 * Verifies searching for transactions (`/findtrans.htm`), including:
 * - Searching by Transaction ID
 * - Searching by Date (`MM-DD-YYYY` format)
 * - Searching by Amount
 * - Validation error messages for invalid ID, invalid date format, and non-numeric amount
 */
describe('08 - Find Transactions', () => {
  // Shared variables populated in `beforeEach` from a freshly created bill payment transaction
  let accountId;
  let transactionId;
  let transactionDate;
  const paymentAmount = '15.50';

  // Runs before each test: create a user, submit a bill payment to generate a transaction,
  // read the transaction ID & formatted date from Account Activity, and open `/findtrans.htm`
  beforeEach(() => {
    cy.fixture('testData').then((data) => {
      cy.registerUniqueUser();

      // Create a bill payment transaction so we have guaranteed searchable transaction data
      cy.visit('/billpay.htm');
      const bp = data.billPay;
      cy.get('input[name="payee.name"]').type(bp.payeeName);
      cy.get('input[name="payee.address.street"]').type(bp.street);
      cy.get('input[name="payee.address.city"]').type(bp.city);
      cy.get('input[name="payee.address.state"]').type(bp.state);
      cy.get('input[name="payee.address.zipCode"]').type(bp.zipCode);
      cy.get('input[name="payee.phoneNumber"]').type(bp.phoneNumber);
      cy.get('input[name="payee.accountNumber"]').type(bp.payeeAccount);
      cy.get('input[name="verifyAccount"]').type(bp.payeeAccount);
      cy.get('input[name="amount"]').type(paymentAmount);

      // Submit payment and capture the source `accountId` from the API response body
      cy.intercept('POST', '**/services_proxy/bank/billpay*').as('submitBillPay');
      cy.get('input[type="button"][value="Send Payment"]').click();
      cy.wait('@submitBillPay').then((interception) => {
        accountId = String(interception.response.body.accountId);
      });

      // Capture the generated transaction ID and formatted date from Account Activity
      cy.intercept('GET', '**/services_proxy/bank/accounts/*/transactions/month/All/type/All').as(
        'getActivity'
      );
      // Use `cy.then()` so `accountId` is resolved before building the activity URL
      cy.then(() => {
        cy.visit(`/activity.htm?id=${accountId}`);
      });
      cy.wait('@getActivity').then((interception) => {
        const tx = interception.response.body[0];
        transactionId = String(tx.id);
        // Convert transaction timestamp to `MM-DD-YYYY` format expected by Find by Date
        const d = new Date(tx.date);
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        const yyyy = d.getFullYear();
        transactionDate = `${mm}-${dd}-${yyyy}`;
      });

      // Navigate to the Find Transactions page
      cy.visit('/findtrans.htm');
    });
  });

  // Test 1: Search by exact Transaction ID and verify the matching row displays the payment amount
  it('should find a transaction by Transaction ID and verify details', () => {
    cy.get('#accountId').select(accountId);
    cy.get('#transactionId').clear().type(transactionId);
    cy.get('#findById').click();

    cy.get('#resultContainer').should('be.visible');
    cy.get('#transactionTable tbody tr').should('have.length.at.least', 1);
    cy.get('#transactionTable tbody tr').first().should('contain', `$${paymentAmount}`);
  });

  // Test 2: Search by formatted transaction date (MM-DD-YYYY) and verify results include the date
  it('should find transactions by Date (MM-DD-YYYY)', () => {
    cy.get('#accountId').select(accountId);
    cy.get('#transactionDate').clear().type(transactionDate);
    cy.get('#findByDate').click();

    cy.get('#resultContainer').should('be.visible');
    cy.get('#transactionTable tbody tr').should('have.length.at.least', 1);
    cy.get('#transactionTable tbody tr').first().should('contain', transactionDate);
  });

  // Test 3: Search by exact payment amount and verify matching results are returned
  it('should find transactions by Amount', () => {
    cy.get('#accountId').select(accountId);
    cy.get('#amount').clear().type(paymentAmount);
    cy.get('#findByAmount').click();

    cy.get('#resultContainer').should('be.visible');
    cy.get('#transactionTable tbody tr').should('have.length.at.least', 1);
    cy.get('#transactionTable tbody tr').first().should('contain', `$${paymentAmount}`);
  });

  // Test 4: Submit invalid inputs in all three search fields and verify their validation errors
  it('should display validation errors for invalid search inputs', () => {
    // Non-numeric transaction ID
    cy.get('#transactionId').clear().type('invalid_id');
    cy.get('#findById').click();
    cy.get('#transactionIdError').should('contain', 'Invalid transaction ID');

    // Wrong date format (YYYY/MM/DD instead of MM-DD-YYYY)
    cy.get('#transactionDate').clear().type('2026/12/24');
    cy.get('#findByDate').click();
    cy.get('#transactionDateError').should('contain', 'Invalid date format');

    // Non-numeric amount
    cy.get('#amount').clear().type('not_a_number');
    cy.get('#findByAmount').click();
    cy.get('#amountError').should('contain', 'Invalid amount');
  });
});
