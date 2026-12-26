# ParaBank Cypress End-to-End (E2E) Automation Framework

## 1. Project Introduction

This project provides a complete, industry-standard **End-to-End (E2E) test automation suite** built with **Cypress** and **JavaScript** for the **ParaBank** demo online banking application (`https://parabank.parasoft.com/`).

The `cypress/e2e/basic/` suite is implemented **without** the Page Object Model (POM) using direct, readable Cypress commands, while `cypress/e2e/pom/` is prepared as a clean placeholder for a future POM-based architecture.

---

## 2. Project Objectives

- Validate critical end-to-end banking workflows in ParaBank (registration, authentication, account creation, transfers, bill pay, transaction search, profile updates, and logout).
- Cover both positive ("happy path") and negative/validation scenarios.
- Keep tests independent, deterministic, and free of hardcoded `cy.wait(ms)` delays by using `cy.intercept()` and Cypress's built-in retryability.
- Generate rich **Mochawesome HTML reports** with pass/fail metrics, execution duration, and failure details.

---

## 3. Technology Stack

| Tool / Library | Purpose |
| --- | --- |
| **Cypress** | E2E browser test runner & assertion engine |
| **JavaScript (CommonJS)** | Test scripting language |
| **Node.js & npm** | Runtime & package/script management |
| **Mocha & Chai** | Test structure (`describe`/`it`) & BDD assertions |
| **Mochawesome + `marge`** | Merged HTML & JSON test reporting |
| **Git & GitHub** | Version control |

---

## 4. Installation Instructions

### Prerequisites
- **Node.js** (v18+ recommended) and **npm**
- **Google Chrome** or **Microsoft Edge** (optional, for cross-browser runs)

### Setup
```bash
# 1. Clone the repository
git clone <your-repo-url>
cd parabank-cypress-automation

# 2. Install npm dependencies
npm install

# 3. Ensure the Cypress binary is installed (required if npm blocks postinstall scripts)
npx cypress install
```

---

## 5. Project Folder Structure

```text
parabank-cypress-automation/
│
├── cypress/
│   ├── e2e/
│   │   ├── basic/                      # Direct Cypress tests (NO POM)
│   │   │   ├── 01-registration.cy.js
│   │   │   ├── 02-login.cy.js
│   │   │   ├── 03-account-overview.cy.js
│   │   │   ├── 04-open-new-account.cy.js
│   │   │   ├── 05-account-details.cy.js
│   │   │   ├── 06-transfer-funds.cy.js
│   │   │   ├── 07-bill-payment.cy.js
│   │   │   ├── 08-find-transactions.cy.js
│   │   │   ├── 09-update-profile.cy.js
│   │   │   └── 10-logout.cy.js
│   │   │
│   │   └── pom/                        # Reserved for future POM suite
│   │       └── README.md
│   │
│   ├── fixtures/
│   │   └── testData.json               # Centralized synthetic test data
│   │
│   └── support/
│       ├── commands.js                 # Reusable custom Cypress commands
│       └── e2e.js                      # Global support entry point
│
├── reports/                            # Mochawesome JSON & HTML reports
├── screenshots/                        # Failure screenshots
├── .gitignore
├── cypress.config.js                   # Cypress & reporter configuration
├── package.json                        # Dependencies & npm scripts
└── README.md
```

---

## 6. Cypress Configuration Explanation

Configuration lives in [`cypress.config.js`](cypress.config.js):

- **`baseUrl`**: `https://parabank.parasoft.com/parabank` — allows clean relative `cy.visit('/register.htm')` calls.
- **`specPattern`**: `cypress/e2e/basic/**/*.cy.js` — targets the Basic (non-POM) suite by default.
- **`viewportWidth` / `viewportHeight`**: `1280 x 720` desktop viewport.
- **Timeouts**: `defaultCommandTimeout: 10000`, `pageLoadTimeout: 30000`, `requestTimeout: 15000`, `responseTimeout: 30000`.
- **Artifacts**: `screenshotOnRunFailure: true` (`screenshots/`).
- **Reporter**: `mochawesome` writing per-spec JSON files into `reports/json/` for merging into a single HTML report.
- **Environment Variables**: `testUsername` and `testPassword` configurable via `PARABANK_USERNAME` / `PARABANK_PASSWORD` or `--env`.

---

## 7. Test Scenario Descriptions

| Spec File | Scenarios Covered |
| --- | --- |
| `01-registration.cy.js` | Page render, unique user registration, empty form required-field validation, missing username, missing password, password mismatch, duplicate username. |
| `02-login.cy.js` | Valid login, invalid username error, invalid password error, empty login form error. |
| `03-account-overview.cy.js` | Overview page heading, table headers, account number/balance/available amount format, Total row, left-menu navigation across banking sections. |
| `04-open-new-account.cy.js` | Open Savings account, open Checking account, verify new account appears in Accounts Overview, server error handling. |
| `05-account-details.cy.js` | Navigate to account activity page, verify account ID/type/balance/available balance, filter transactions by period and type. |
| `06-transfer-funds.cy.js` | Transfer funds between accounts & verify updated balance, zero amount, negative amount, invalid non-numeric amount, server error handling. |
| `07-bill-payment.cy.js` | Submit valid bill payment, missing required fields validation, account mismatch error, invalid amount error. |
| `08-find-transactions.cy.js` | Search by Transaction ID, Date (`MM-DD-YYYY`), and Amount; validate invalid ID/date/amount error messages. |
| `09-update-profile.cy.js` | Update customer name, address, and phone number; verify persistence after reload; required-field validation. |
| `10-logout.cy.js` | Log out via left menu, verify return to login page, verify protected pages do not expose account data when logged out. |

---

## 8. How to Execute Tests

```bash
# Run all basic tests in headless Electron mode
npm run test:basic

# Open Cypress interactive Test Runner
npm run cy:open

# Run a single spec file
npm run test:spec "cypress/e2e/basic/01-registration.cy.js"

# Run tests in Google Chrome (headless)
npm run test:chrome

# Run tests in Microsoft Edge (headless)
npm run test:edge

# Run all basic tests and generate merged HTML report
npm run test:report
```

---

## 9. How to Generate Reports

Mochawesome outputs individual JSON files per spec into `reports/json/`. Merge and render them into a single self-contained HTML report:

```bash
npm run report
```

Open `reports/html/report.html` in any browser to view:
- Total test cases, passed, failed, and pending counts
- Execution duration and suite breakdown
- Error messages and stack traces for any failures

---

## 10. How to Debug Failed Tests

1. **Interactive Mode**: Run `npm run cy:open`, click the failing spec, and inspect each command snapshot in the Cypress Command Log.
2. **Screenshots**: Check `screenshots/` for automatic failure screenshots.
3. **Network Requests**: Inspect `cy.wait('@alias')` in the Command Log to verify AJAX calls to `services_proxy/bank/...` returned HTTP `200`.
4. **Demo Server State**: ParaBank is a public demo environment that resets periodically; tests register unique users dynamically to stay resilient.

---

## 11. How to Add New Test Cases

1. Add any new test data to `cypress/fixtures/testData.json`.
2. Create a new spec in `cypress/e2e/basic/` (e.g., `11-request-loan.cy.js`) or add an `it()` block to an existing spec.
3. Use `cy.registerUniqueUser()` in `beforeEach()` if the test requires an authenticated session.
4. Use `cy.intercept()` to synchronize with ParaBank's AJAX endpoints instead of fixed `cy.wait(ms)` calls.

---

## 12. Difference Between Basic Cypress Testing and POM

| Aspect | Basic (No POM) — `cypress/e2e/basic/` | Page Object Model (POM) — `cypress/e2e/pom/` |
| --- | --- | --- |
| **Structure** | Direct Cypress commands inside `it()` blocks | Selectors and actions encapsulated in Page classes |
| **Learning Curve** | Beginner-friendly, immediately readable | Intermediate/Advanced, requires OOP/abstraction |
| **Maintenance** | Selector changes require updating each spec | Selector changes are updated once in the Page class |
| **Best For** | Small-to-medium suites, quick onboarding | Large enterprise suites with shared workflows |
# ParaBank-Cypress-End-to-End
