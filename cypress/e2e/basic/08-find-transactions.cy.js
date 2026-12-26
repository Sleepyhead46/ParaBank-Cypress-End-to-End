describe('08 - Find Transactions', () => {
  let accountId;
  let transactionId;
  let transactionDate;
  const paymentAmount = '15.50';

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

      cy.intercept('POST', '**/services_proxy/bank/billpay*').as('submitBillPay');
      cy.get('input[type="button"][value="Send Payment"]').click();
      cy.wait('@submitBillPay').then((interception) => {
        accountId = String(interception.response.body.accountId);
      });

      // Capture the generated transaction ID and formatted date from Account Activity
      cy.intercept('GET', '**/services_proxy/bank/accounts/*/transactions/month/All/type/All').as(
        'getActivity'
      );
      cy.then(() => {
        cy.visit(`/activity.htm?id=${accountId}`);
      });
      cy.wait('@getActivity').then((interception) => {
        const tx = interception.response.body[0];
        transactionId = String(tx.id);
        const d = new Date(tx.date);
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        const yyyy = d.getFullYear();
        transactionDate = `${mm}-${dd}-${yyyy}`;
      });

      cy.visit('/findtrans.htm');
    });
  });

  it('should find a transaction by Transaction ID and verify details', () => {
    cy.get('#accountId').select(accountId);
    cy.get('#transactionId').clear().type(transactionId);
    cy.get('#findById').click();

    cy.get('#resultContainer').should('be.visible');
    cy.get('#transactionTable tbody tr').should('have.length.at.least', 1);
    cy.get('#transactionTable tbody tr').first().should('contain', `$${paymentAmount}`);
  });

  it('should find transactions by Date (MM-DD-YYYY)', () => {
    cy.get('#accountId').select(accountId);
    cy.get('#transactionDate').clear().type(transactionDate);
    cy.get('#findByDate').click();

    cy.get('#resultContainer').should('be.visible');
    cy.get('#transactionTable tbody tr').should('have.length.at.least', 1);
    cy.get('#transactionTable tbody tr').first().should('contain', transactionDate);
  });

  it('should find transactions by Amount', () => {
    cy.get('#accountId').select(accountId);
    cy.get('#amount').clear().type(paymentAmount);
    cy.get('#findByAmount').click();

    cy.get('#resultContainer').should('be.visible');
    cy.get('#transactionTable tbody tr').should('have.length.at.least', 1);
    cy.get('#transactionTable tbody tr').first().should('contain', `$${paymentAmount}`);
  });

  it('should display validation errors for invalid search inputs', () => {
    cy.get('#transactionId').clear().type('invalid_id');
    cy.get('#findById').click();
    cy.get('#transactionIdError').should('contain', 'Invalid transaction ID');

    cy.get('#transactionDate').clear().type('2026/12/24');
    cy.get('#findByDate').click();
    cy.get('#transactionDateError').should('contain', 'Invalid date format');

    cy.get('#amount').clear().type('not_a_number');
    cy.get('#findByAmount').click();
    cy.get('#amountError').should('contain', 'Invalid amount');
  });
});
