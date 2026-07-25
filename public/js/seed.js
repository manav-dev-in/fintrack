/**
 * FinTrack - Seed Sample Data Generator
 * Useful for populating demo accounts with realistic finance data
 */

const FinTrackSeed = {
  async seedDemoData(uid) {
    if (!uid) {
      FinTrackUI.showToast('Please sign in to seed data', 'error');
      return;
    }

    const sampleIncomes = [
      { amount: 5500, source: 'Acme Corp', category: 'Salary', date: '2026-07-01', notes: 'Monthly salary payout' },
      { amount: 950, source: 'Freelance Design', category: 'Freelance', date: '2026-07-10', notes: 'Brand identity & UI design' },
      { amount: 320, source: 'Stock Dividend', category: 'Investment', date: '2026-07-15', notes: 'S&P 500 quarterly payout' },
      { amount: 150, source: 'E-commerce Store', category: 'Business', date: '2026-07-19', notes: 'Digital product sales' }
    ];

    const sampleExpenses = [
      { title: 'Apartment Rent', amount: 1450, category: 'Rent', reason: 'Monthly housing expense', necessary: true, date: '2026-07-02', notes: 'Electronic transfer' },
      { title: 'Whole Foods Market', amount: 280, category: 'Food', reason: 'Weekly grocery run', necessary: true, date: '2026-07-06', notes: 'Groceries' },
      { title: 'Standing Desk Upgrade', amount: 320, category: 'Shopping', reason: 'Home office ergonomic desk', necessary: false, date: '2026-07-09', notes: 'Motorized desk' },
      { title: 'Electric & Heating Bill', amount: 125, category: 'Bills', reason: 'Monthly energy bill', necessary: true, date: '2026-07-12', notes: 'Utilities' },
      { title: 'Dinner with Friends', amount: 85, category: 'Entertainment', reason: 'Weekend social dinner', necessary: false, date: '2026-07-16', notes: 'Italian bistro' },
      { title: 'Gym Membership', amount: 60, category: 'Healthcare', reason: 'Monthly fitness pass', necessary: true, date: '2026-07-18', notes: 'Health' },
      { title: 'Fuel & Commute', amount: 75, category: 'Transport', reason: 'Gasoline fill-up', necessary: true, date: '2026-07-21', notes: 'Commute' }
    ];

    const sampleBudgets = [
      { category: 'Rent', monthlyBudget: 1450 },
      { category: 'Food', monthlyBudget: 400 },
      { category: 'Shopping', monthlyBudget: 350 },
      { category: 'Bills', monthlyBudget: 200 },
      { category: 'Entertainment', monthlyBudget: 150 },
      { category: 'Transport', monthlyBudget: 120 }
    ];

    const sampleGoals = [
      { goalName: 'Emergency Savings Reserve', targetAmount: 12000, currentAmount: 8500, deadline: '2026-12-31' },
      { goalName: 'New M3 MacBook Max', targetAmount: 3200, currentAmount: 2400, deadline: '2026-10-15' },
      { goalName: 'Summer Vacation to Italy', targetAmount: 4500, currentAmount: 1800, deadline: '2027-06-01' }
    ];

    try {
      FinTrackUI.showToast('Seeding sample data...', 'info');

      for (const inc of sampleIncomes) {
        await FinTrackDB.addIncome(uid, inc);
      }
      for (const exp of sampleExpenses) {
        await FinTrackDB.addExpense(uid, exp);
      }
      for (const bgt of sampleBudgets) {
        await FinTrackDB.setBudget(uid, bgt.category, bgt.monthlyBudget);
      }
      for (const goal of sampleGoals) {
        await FinTrackDB.addSavingsGoal(uid, goal);
      }

      FinTrackUI.showToast('Sample dataset created successfully!', 'success');
      setTimeout(() => window.location.reload(), 1000);
    } catch (err) {
      console.error('Seeding error:', err);
      FinTrackUI.showToast('Failed to seed sample data: ' + err.message, 'error');
    }
  }
};
