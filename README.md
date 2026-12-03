# 💸 PennyPath – Personal Finance Tracker

**Manage your money. Track your spending. Reach your savings goals.**

PennyPath is a responsive personal finance tracking application that helps users manage their income, expenses, budgets, and savings goals in one place. It provides an easy-to-use dashboard to monitor financial activity and view monthly reports.

## ✨ Features

- **User Authentication:** Create an account and securely log in using email and password.
- **Protected Dashboard:** Access your personal finance dashboard after successful authentication.
- **Transaction Management:** Add and manage income and expense transactions.
- **Budget Management:** Set budgets and monitor your spending.
- **Savings Goals:** Create savings goals and track your progress.
- **Monthly Reports:** View monthly financial summaries and activity.
- **Responsive Interface:** Use PennyPath across different screen sizes.
- **Theme Preferences:** Save your preferred appearance.
- **Personalized Data:** Keep financial data separated between browser accounts.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | Page structure |
| CSS3 | Styling and responsive design |
| JavaScript | Frontend functionality |
| Node.js | Backend server |
| JSON | Local account storage |
| Browser localStorage | Transactions, budgets, savings goals and theme preferences |

## 🚀 Getting Started

### Prerequisites

- [Node.js (LTS)](https://nodejs.org/)
- A modern web browser
- Visual Studio Code (recommended)

### Installation

**1. Clone the repository**

```bash
git clone <your-repository-url>
```

**2. Navigate to the project directory**

```bash
cd PennyPath
```

**3. Start the Node.js server**

```bash
node server.js
```

Alternatively, if the npm start script is configured:

```bash
npm start
```

**4. Open the application**

Visit the following URL in your browser:

```text
http://localhost:5000
```

**5. Create an account**

Click **Get Started**, register with your details, and access your personal dashboard.

> **Important:** Authentication requires the Node.js server. Do not open `index.html` directly or use the VS Code Live Server extension.

### Troubleshooting

If you see an `EADDRINUSE` error, port 5000 is already being used by another process. Close the other PennyPath server or terminal and start the application again.

## 🔐 Authentication

PennyPath uses a server-side authentication system.

- Registration is handled through the `/api/register` endpoint.
- Login is handled through the `/api/login` endpoint.
- Passwords are hashed using Node.js `scrypt` instead of being stored as plain text.
- The server issues an HTTP-only session cookie.
- The dashboard and monthly reports are protected and require a valid session.
- User accounts are stored locally in `data/users.json`.

**Note:** The `data/users.json` file is created automatically if it does not exist. Back up this file to preserve locally registered accounts.

## 💾 Data Storage

PennyPath currently uses two storage mechanisms:

- **Server-side JSON storage:** Stores registered user accounts.
- **Browser localStorage:** Stores transactions, budgets, savings goals and theme preferences.

Financial data is currently stored locally in the browser. It is not synchronized across devices or connected to a production database.

This project is a local development prototype, not a production-ready banking application. Do not enter bank passwords, card PINs or other sensitive banking credentials.

## 📁 Project Structure

```text
PennyPath/
│
├── index.html
├── login.html
├── register.html
├── auth.js
│
├── dashboardd.html
├── dashboard.js
│
├── monthly_report.html
├── monthly_report.js
│
├── server.js
│
└── data/
    └── users.json
```

## 🔮 Future Improvements

- Integration with UPI payment applications.
- Automatic transaction tracking through supported financial data integrations.
- Database integration for persistent financial records.
- Data synchronization across multiple devices.
- Enhanced financial analytics and spending insights.

---

## 📸 Screenshots


![PennyPath Landing Page](screenshots/1.png)


![PennyPath Login Page](screenshots/2.png)


![PennyPath Registration Page](screenshots/3.png)


![PennyPath Dashboard](screenshots/4.png)
