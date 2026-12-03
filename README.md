# PennyPath 💸

PennyPath is a responsive personal-finance tracker. It includes a landing page, account registration and login, a protected dashboard, transaction management, budgets, savings goals and monthly reports.

## Run locally (important)

Authentication requires the Node.js server. Do **not** open `index.html` directly and do **not** use the VS Code Live Server extension.

1. Install Node.js (LTS) if needed.
2. Extract this ZIP.
3. Open the extracted `PennyPath` folder in VS Code.
4. Open the VS Code terminal (**Terminal → New Terminal**).
5. Run:

   ```bash
   node server.js
   ```

   Or run `npm start`.
6. Keep that terminal open and visit **http://localhost:5000** in your browser.
7. Select **Get started**, create an account, and PennyPath should take you to the dashboard.

If the terminal says `EADDRINUSE`, another program is already using port 5000. Close the other PennyPath server/terminal and run the command again.

## Authentication

- Registration and login use `/api/register` and `/api/login` on the Node server.
- Passwords are hashed with Node's `scrypt`; plain-text passwords are not saved.
- The server issues an HTTP-only session cookie.
- The dashboard and monthly report require a valid session.
- Accounts are stored in `data/users.json` for this local prototype. Back up this file if you need to preserve local accounts.

## Project data

Transactions, budgets, savings goals and theme preferences are currently stored in browser `localStorage`. They are not synced across devices or backed by a production database. This is a local development prototype, not a production-ready banking application. Do not enter bank passwords, card PINs or other banking credentials.

## Main files

- `index.html` — landing page
- `login.html` / `register.html` — authentication pages
- `auth.js` — login and registration requests
- `server.js` — Node.js server and authentication API
- `dashboardd.html` / `dashboard.js` — finance dashboard
- `monthly_report.html` / `monthly_report.js` — monthly report
- `data/users.json` — local account store (created automatically if missing)
