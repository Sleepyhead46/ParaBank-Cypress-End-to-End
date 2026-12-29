const billPayPage = require('../../pages/BillPayPage');
const accountActivityPage = require('../../pages/AccountActivityPage');
const findTransactionsPage = require('../../pages/FindTransactionsPage');

/**
 * E2E Test Suite (POM): 08 - Find Transactions
 *
 * Verifies searching for transactions (`/findtrans.htm`) using `FindTransactionsPage`:
 * - Searching by Transaction ID
 * - Searching by Date (`MM-DD-YYYY` format)
 * - Searching by Amount
 * - Validation error messages for invalid ID, invalid date format, and non-numeric amount
 */
describe('08 - Find Transactions (POM)', () => {
  // Shared transaction metadata populated from a freshly created bill payment in `beforeEach`
  let accountId;
  let transactionId;
  let transactionDate;
  const paymentAmount = '15.50';

  // Runs before each test: register a user, submit a bill payment to create a transaction,
  // extract its ID and formatted date from Account Activity, and open `/findtrans.htm`
  beforeEach(() => {
    cy.fixture('testData').then((data) => {
      cy.registerUniqueUser();

      // Step 1: Submit a bill payment so we have deterministic transaction data to search
      billPayPage.visit();
      const bp = data.billPay;
      cy.intercept('POST', '**/services_proxy/bank/billpay*').as('submitBillPay');
      billPayPage.payBill({
        ...bp,
        verifyAccount: bp.payeeAccount,
        amount: paymentAmount,
      });

      // Capture the source `accountId` from the billpay API response
      cy.wait('@submitBillPay').then((interception) => {
        accountId = String(interception.response.body.accountId);
      });

      // Step 2: Visit Account Activity to read the generated transaction ID and timestamp
      cy.intercept('GET', '**/services_proxy/bank/accounts/*/transactions/month/All/type/All').as(
        'getActivity'
      );
      cy.then(() => {
        accountActivityPage.visit(accountId);
      });
      cy.wait('@getActivity').then((interception) => {
        const tx = interception.response.body[0];
        transactionId = String(tx.id);
        // Format timestamp as `MM-DD-YYYY` expected by Find by Date
        const d = new Date(tx.date);
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        const yyyy = d.getFullYear();
        transactionDate = `${mm}-${dd}-${yyyy}`;
      });

      // Step 3: Navigate to Find Transactions
      findTransactionsPage.visit();
    });
  });

  // Test 1: Search by exact Transaction ID and verify the payment amount appears in results
  it('should find a transaction by Transaction ID and verify details', () => {
    findTransactionsPage.selectAccount(accountId);
    findTransactionsPage.searchById(transactionId);

    findTransactionsPage.resultContainer.should('be.visible');
    findTransactionsPage.transactionRows.should('have.length.at.least', 1);
    findTransactionsPage.transactionRows.first().should('contain', `$${paymentAmount}`);
  });

  // Test 2: Search by formatted transaction date (`MM-DD-YYYY`) and verify matching rows
  it('should find transactions by Date (MM-DD-YYYY)', () => {
    findTransactionsPage.selectAccount(accountId);
    findTransactionsPage.searchByDate(transactionDate);

    findTransactionsPage.resultContainer.should('be.visible');
    findTransactionsPage.transactionRows.should('have.length.at.least', 1);
    findTransactionsPage.transactionRows.first().should('contain', transactionDate);
  });

  // Test 3: Search by exact payment amount and verify matching rows
  it('should find transactions by Amount', () => {
    findTransactionsPage.selectAccount(accountId);
    findTransactionsPage.searchByAmount(paymentAmount);

    findTransactionsPage.resultContainer.should('be.visible');
    findTransactionsPage.transactionRows.should('have.length.at.least', 1);
    findTransactionsPage.transactionRows.first().should('contain', `$${paymentAmount}`);
  });

  // Test 4: Submit invalid inputs in all three search fields and verify validation errors
  it('should display validation errors for invalid search inputs', () => {
    findTransactionsPage.searchById('invalid_id');
    findTransactionsPage.transactionIdError.should('contain', 'Invalid transaction ID');

    findTransactionsPage.searchByDate('2026/12/24');
    findTransactionsPage.transactionDateError.should('contain', 'Invalid date format');

    findTransactionsPage.searchByAmount('not_a_number');
    findTransactionsPage.amountError.should('contain', 'Invalid amount');
  });
});
