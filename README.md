# Weekly Finance Tracker

A modern React-based personal finance tracking application focused on weekly budgeting and expense management.

## Features

- **Dashboard**: Overview of all your finances with charts and statistics
- **Weekly Budget Tracking**: Set and monitor your weekly spending goals
- **Transaction Management**: Add transactions manually, via bulk paste, or CSV upload
- **Multiple Views**: Weekly, fortnightly, and monthly analysis
- **Category Insights**: Automatic categorization and spending breakdown by category
- **Period Comparison**: Compare spending across different weeks or months
- **Data Management**: Export your data to CSV or clear all data

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Then open your browser to `http://localhost:5173`

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Usage

### Adding Transactions

1. Go to the "Add Transactions" tab
2. Choose one of three methods:
   - Manual entry: Enter date, amount, description, and optionally category
   - Bulk paste: Paste CSV data directly
   - File upload: Upload a CSV file

### Setting Weekly Budget

1. Go to the "Dashboard" or "Weekly View" tab
2. Enter your desired weekly budget in AUD
3. Track your progress with the visual progress bar

### Viewing Reports

- **Dashboard**: See overall statistics and recent transactions
- **Weekly View**: Detailed analysis of a specific week with daily breakdown
- **Fortnightly View**: Two-week period analysis
- **Monthly View**: Month-by-month breakdown with weekly trends
- **Compare Periods**: Side-by-side comparison of different time periods

## Technology Stack

- React 18
- Vite
- Chart.js for data visualization
- LocalStorage for data persistence

## Design Updates

- Removed purple color scheme, replaced with professional blue gradient
- Removed all emoji icons for a cleaner, more professional look
- Modern, responsive design
- Enhanced weekly tracking features with budget monitoring
- Daily spending breakdown charts
- Category insights with percentage breakdowns

## Data Storage

All data is stored locally in your browser's localStorage. Your financial data never leaves your device.

## Export Data

You can export all your transactions to CSV format from the "Manage Data" tab for backup or analysis in other tools.
