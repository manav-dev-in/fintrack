# FinTrack - Production-Ready Personal Finance Management System

**FinTrack** is a modern, high-performance, multi-page web application (MPA) built with **HTML5, Vanilla CSS3, Vanilla ES6+ JavaScript, Google Firebase (Authentication, Cloud Firestore, Firebase Storage), and Chart.js**.

Designed with a sleek Emerald Green theme (`#16A34A`), glassmorphism 18px rounded cards, soft elevation shadows, 8px grid spacing, WCAG compliance, and dark/light mode preference persistence.

---

## 🌟 Key Features

* **Multi-Page Application (MPA)**: Clean, modular structure (`index.html`, `login.html`, `dashboard.html`, `income.html`, `expenses.html`, `savings.html`, `budgets.html`, `analytics.html`, `reports.html`, `profile.html`, `settings.html`, `contact.html`).
* **Firebase Authentication**: Email/Password & Google OAuth popup support with automatic session persistence and security route protection.
* **Cloud Firestore Backend**: Per-user data isolation under `users/{uid}/...` with Firestore Security Rules (`firestore.rules`).
* **Real-time Synchronization**: Live updates via `onSnapshot` listeners.
* **Interactive Dashboard**: 6 Summary KPI Cards (Total Income, Total Expenses, Current Savings, Net Balance, Remaining Budget, Monthly Spending), Recent Activity Feed, Budget Alert Callouts, and Savings Goal Progress.
* **Income & Expenses CRUD**: Search, category filters, date filters, sorting, and necessity evaluation for spending leaks.
* **Savings & Goals Engine**: Automated `Savings = Income - Expense` calculations, savings rate %, multiple goals, target progress bars, and velocity-based completion date estimator.
* **Budget Planner**: Monthly category caps, visual progress indicators, 80% usage warning badges, and red overspend alerts.
* **Chart.js Analytics**: Interactive Doughnut/Pie, Bar, and Line/Area cashflow charts with date range filtering.
* **Reports Generator**: Instant 1-click exports to **PDF**, **CSV**, and **Excel** spreadsheets.
* **Profile & Storage**: Avatar image uploads via Firebase Storage, display name, currency selector, timezone, and language.
* **1-Click Demo Data Seeder**: Built-in sample dataset generator in Settings to quickly populate demo data for testing.
* **Light / Dark Mode**: Toggle theme with automatic `localStorage` persistence and automatic Chart.js color adaptation.

---

## 📁 Project Directory Structure

```
d:/Personal/Websites/FinTrack/
├── index.html                      # Landing Page (Hero, Features, Footer)
├── firebase.config.js               # Firebase Configuration Template
├── firestore.rules                 # Cloud Firestore Security Rules
├── README.md                       # Documentation & Setup Guide
├── .env.example                    # Environment key template
├── pages/
│   ├── login.html                  # Auth Portal (Sign in, Register, Google, Password Reset)
│   ├── dashboard.html              # Main Dashboard Overview & KPI Cards
│   ├── income.html                 # Income Tracker & Modal
│   ├── expenses.html               # Expense Tracker & Necessity Toggle
│   ├── savings.html                # Savings Overview & Milestone Goals
│   ├── budgets.html                # Category Budget Limits & Alert Indicators
│   ├── analytics.html              # Chart.js Visualizations & Ratios
│   ├── reports.html                # Financial Audit Reports (PDF/CSV/Excel)
│   ├── profile.html                # User Profile & Avatar Uploader
│   ├── settings.html               # Theme, Notifications, Sample Data Seeder
│   └── contact.html                # Support Contact Form
└── public/
    ├── css/
    │   ├── main.css                # Base design system & dark mode variables
    │   ├── components.css          # Cards, modals, buttons, tables, toasts, skeletons, badges
    │   ├── dashboard.css           # Dashboard layout & stats grid
    │   └── landing.css             # Hero & features section styling
    ├── js/
    │   ├── app.js                  # Global controller (Theme, Mobile Sidebar, Auth observer)
    │   ├── auth.js                 # Firebase Auth service (Login, Register, Google, Reset)
    │   ├── db.js                   # Firestore Database CRUD & Realtime listeners
    │   ├── storage.js              # Firebase Storage image uploader
    │   ├── ui.js                   # UI utilities (Toast, Modal, Currency/Date formatters)
    │   ├── dashboard.js            # Dashboard page recalculations
    │   ├── income.js               # Income page logic
    │   ├── expenses.js             # Expenses page logic
    │   ├── savings.js              # Savings & Goal logic
    │   ├── budgets.js              # Budget planner logic
    │   ├── analytics.js            # Chart.js rendering & metrics
    │   ├── reports.js              # Report generator & export engine
    │   ├── profile.js              # Profile management logic
    │   ├── settings.js             # Settings & Account controls
    │   ├── contact.js              # Contact form handler
    │   └── seed.js                 # Sample dataset seeder
    └── images/
        ├── hero-bg.png             # Hero background image
        └── logo.svg                # FinTrack Brand Logo
```

---

## 🚀 Quick Setup & Firebase Configuration

1. **Clone / Download the Repository** to your local machine.
2. **Create a Firebase Project**:
   - Go to the [Firebase Console](https://console.firebase.google.com/).
   - Click **Add Project** and name it `fintrack-app`.
   - Enable **Authentication** (Sign-in Method: Enable **Email/Password** and **Google**).
   - Enable **Cloud Firestore** in Production mode.
   - Enable **Firebase Storage**.
3. **Configure `firebase.config.js`**:
   - Open `firebase.config.js`.
   - Replace `YOUR_API_KEY`, `YOUR_PROJECT_ID`, `YOUR_APP_ID`, etc., with your actual Firebase web app credentials from Project Settings.
4. **Deploy Firestore Rules**:
   - Copy the rules from `firestore.rules` into Firebase Console -> Firestore Database -> Rules.
5. **Run Locally**:
   - Simply double click `index.html` or serve via any static file web server (Live Server, Python `http.server`, or GitHub Pages).
6. **Seed Sample Data (Optional)**:
   - Once logged in, visit **Settings** (`pages/settings.html`) and click **Seed Demo Data** to populate your account with sample income, expenses, budgets, and savings targets!

---

## 🔒 Security & WCAG Accessibility

* **Strict Auth Verification**: Users can only access their own documents (`request.auth.uid == userId`).
* **Semantic HTML5**: Native elements (`<main>`, `<header>`, `<aside>`, `<section>`, `<table>`, `<form>`).
* **WCAG Contrast Ratio**: Optimized text and background color contrasts in both Light and Dark themes.

---

© FinTrack 2026 | All Rights Reserved  
Contact Developer: [xyz@abc.com](mailto:xyz@abc.com)
