# FinTrack - Personal Finance Management System

## Project Overview

Create a modern, responsive **Multi-Page Application (MPA)** that helps users track their income, expenses, savings, and financial habits.

The website should have a **minimalistic, professional, and intuitive design** with smooth animations, clean typography, rounded cards, subtle shadows, and plenty of spacing. It should be simple enough for beginners while powerful enough for long-term finance tracking.

The colour palette should revolve around:

* Emerald Green
* White
* Dark Grey
* Soft Background Greys
* Accent Blue for statistics
* Red for expenses
* Green for income

The website must support:

* Light Mode
* Dark Mode
* Responsive design
* Smooth page transitions
* Accessibility
* Mobile, Tablet and Desktop layouts

---

# Authentication

Create a dedicated authentication page.

Allow users to:

* Sign Up
* Log In
* Continue with Google
* Forgot Password

Required fields:

* Full Name
* Email
* Password
* Confirm Password

Passwords should support visibility toggling.

---

# Landing Page

The landing page should act as the introduction to FinTrack.

Hero Section

Large title:

# FinTrack

Subtitle:

"Manage your money. Build better habits. Achieve your financial goals."

Background:

Use Hero-bg.png with a translucent green overlay.

CTA buttons:

* Get Started
* Learn More

Navigation:

* Home
* Features
* Dashboard
* Contact
* Login

---

# Features Section

Display feature cards explaining the platform.

Example cards:

* Income Tracking
* Expense Management
* Savings Overview
* Monthly Reports
* Interactive Charts
* Budget Planning
* Goal Tracking
* Secure Cloud Storage

Each card should contain:

* Icon
* Title
* Short description

---

# User Dashboard

After login the user enters their dashboard.

The dashboard should display:

Welcome back, [User Name]

Quick statistics cards:

* Total Income
* Total Expenses
* Total Savings
* This Month's Spending
* Remaining Budget
* Net Balance

Below these should be recent transactions.

---

# Income Page

Allow users to record every source of income.

Fields:

* Amount
* Income Source
* Category

Examples:

* Salary
* Freelance
* Business
* Gift
* Investment
* Refund
* Other

Date

Optional Notes

Buttons:

* Save
* Clear

Display:

Income History Table

Columns:

* Amount
* Source
* Category
* Date
* Notes
* Edit
* Delete

Search bar

Filters:

* Daily
* Weekly
* Monthly
* Yearly

Sorting:

Newest
Oldest
Highest
Lowest

---

# Expense Page

Allow users to record expenses.

Fields:

* Amount
* Expense Name
* Category

Categories:

* Food
* Transport
* Shopping
* Bills
* Rent
* Entertainment
* Education
* Healthcare
* Investments
* Other

Additional fields:

* Why did you spend it?
* Was it necessary?
* Date
* Notes

Display:

Expense History Table

Features:

* Search
* Edit
* Delete
* Filters
* Sorting

---

# Savings Page

Automatically calculate:

Savings = Income − Expenses

Display:

* Current Savings
* Monthly Savings
* Average Savings
* Savings Rate (%)

Allow manual savings goals.

Example:

Goal:

£5,000 Laptop

Progress bar

Current:

£2,850 / £5,000

Estimated completion date.

Allow multiple goals.

---

# Budget Planner

Users can create monthly budgets.

Example:

Food

Budget:
£300

Spent:
£212

Remaining:
£88

Visual progress bar.

Automatically warn when approaching the budget limit.

---

# Analytics Page

This page should be highly interactive.

Include:

## Pie Charts

Income Breakdown

Expense Breakdown

Category Spending

---

## Line Graphs

Income Over Time

Expenses Over Time

Savings Growth

Net Worth Trend

---

## Bar Charts

Monthly Income

Monthly Expenses

Monthly Savings

Top Spending Categories

---

## Filters

Today

This Week

This Month

Last Month

Last 3 Months

Last 6 Months

This Year

Custom Date Range

---

## Statistics

Highest Expense

Highest Income

Average Daily Spending

Average Monthly Income

Largest Category

Most Frequent Expense

Savings Percentage

Net Profit

---

# Reports

Allow users to generate reports.

Export options:

* PDF
* CSV
* Excel

Report includes:

* Income Summary
* Expense Summary
* Savings
* Charts
* Budget Performance

---

# Profile Page

Users can edit:

* Profile Picture
* Name
* Email
* Password

Preferences:

* Currency
* Time Zone
* Language
* Theme

---

# Settings

Include:

* Light/Dark Mode Toggle
* Notification Settings
* Data Backup
* Privacy Settings
* Delete Account

---

# Contact Page

Simple contact form.

Fields:

* Name
* Email
* Subject
* Message

---

# Footer

Present on every page.

```
© FinTrack 2026 | All Rights Reserved

Contact the developer:
xyz@abc.com
```

---

# Navigation Structure

```
Home

Features

Dashboard

Income

Expenses

Savings

Budgets

Analytics

Reports

Profile

Settings

Contact
```

---

# UI/UX Requirements

* Minimalistic design
* Rounded cards (16–20px radius)
* Soft shadows
* Smooth hover animations
* Consistent spacing (8px grid system)
* Sticky navigation bar
* Floating action button for adding transactions
* Toast notifications for successful actions
* Skeleton loaders while loading data
* Empty states with helpful illustrations
* Fully responsive design
* Keyboard accessibility
* WCAG-compliant colour contrast
* Smooth page transitions
* Modern dashboard aesthetic inspired by Notion, Linear, and Stripe

---

# Technical Requirements

* **Architecture:** Multi-Page Application (MPA), **not** a Single-Page Application (SPA).
* **Responsive:** Optimised for desktop, tablet, and mobile.
* **Authentication:** Email/password and Google Sign-In.
* **Theme:** Light/Dark mode with user preference saved across sessions.
* **Charts:** Use interactive charts (pie, line, bar, and area) with filtering by date range and category.
* **Data Management:** Full CRUD (Create, Read, Update, Delete) support for income, expenses, budgets, and savings goals.
* **Search & Filters:** Fast search, category filters, date filters, and sorting on transaction pages.
* **Performance:** Fast page loads, lazy loading where appropriate, and clean, maintainable code.
* **Security:** Validate all user input, protect routes after authentication, securely store credentials, and sanitise user-provided data.
* **Code Quality:** Use reusable components, consistent styling, semantic HTML, and well-organised project structure.

This version turns your idea into a specification that's much closer to what a real software development team would work from, while still keeping the app focused, modern, and achievable.
