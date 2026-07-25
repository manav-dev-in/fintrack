/**
 * FinTrack - Dashboard Controller
 * Real-time subscriber to Firestore data for calculations and UI rendering
 */

document.addEventListener('DOMContentLoaded', () => {
  FinTrackAuth.onAuthStateChanged(user => {
    if (user) {
      FinTrackDashboard.init(user.uid);
    }
  });
});

const FinTrackDashboard = {
  uid: null,
  incomes: [],
  expenses: [],
  budgets: [],
  goals: [],
  currency: 'USD',

  async init(uid) {
    this.uid = uid;
    
    // Fetch profile currency
    const profile = await FinTrackDB.getUserProfile(uid);
    if (profile && profile.currency) {
      this.currency = profile.currency;
    }

    // Subscribe to Firestore collections
    FinTrackDB.subscribeIncome(uid, (items) => {
      this.incomes = items;
      this.recalculateAndRender();
    });

    FinTrackDB.subscribeExpenses(uid, (items) => {
      this.expenses = items;
      this.recalculateAndRender();
    });

    FinTrackDB.subscribeBudgets(uid, (items) => {
      this.budgets = items;
      this.recalculateAndRender();
    });

    FinTrackDB.subscribeSavingsGoals(uid, (items) => {
      this.goals = items;
      this.renderGoals();
    });
  },

  recalculateAndRender() {
    const totalIncome = this.incomes.reduce((acc, i) => acc + (parseFloat(i.amount) || 0), 0);
    const totalExpenses = this.expenses.reduce((acc, e) => acc + (parseFloat(e.amount) || 0), 0);
    const currentSavings = totalIncome - totalExpenses;
    const netBalance = currentSavings;

    // Monthly spending (current month filter)
    const currentMonthStr = new Date().toISOString().substring(0, 7);
    const monthlySpending = this.expenses
      .filter(e => e.date && e.date.startsWith(currentMonthStr))
      .reduce((acc, e) => acc + (parseFloat(e.amount) || 0), 0);

    // Total monthly budget set
    const totalBudgetSet = this.budgets.reduce((acc, b) => acc + (parseFloat(b.monthlyBudget) || 0), 0);
    const remainingBudget = Math.max(0, totalBudgetSet - monthlySpending);
    const budgetUsedPct = totalBudgetSet > 0 ? Math.min(100, Math.round((monthlySpending / totalBudgetSet) * 100)) : 0;

    // Update KPI Card UI Elements
    document.getElementById('dashTotalIncome').textContent = FinTrackUI.formatCurrency(totalIncome, this.currency);
    document.getElementById('dashTotalExpenses').textContent = FinTrackUI.formatCurrency(totalExpenses, this.currency);
    document.getElementById('dashCurrentSavings').textContent = FinTrackUI.formatCurrency(currentSavings, this.currency);
    document.getElementById('dashNetBalance').textContent = FinTrackUI.formatCurrency(netBalance, this.currency);
    document.getElementById('dashRemainingBudget').textContent = FinTrackUI.formatCurrency(remainingBudget, this.currency);
    document.getElementById('dashMonthlySpending').textContent = FinTrackUI.formatCurrency(monthlySpending, this.currency);
    document.getElementById('dashBudgetUsage').textContent = `${budgetUsedPct}% of budget used`;

    this.renderBudgetAlerts(totalBudgetSet, monthlySpending, budgetUsedPct);
    this.renderRecentTransactions();
  },

  renderBudgetAlerts(totalBudget, spent, pct) {
    const alertContainer = document.getElementById('dashBudgetAlertsContainer');
    if (!alertContainer) return;

    alertContainer.innerHTML = '';
    if (totalBudget > 0 && pct >= 100) {
      alertContainer.innerHTML = `
        <div class="alert-box danger">
          <i class="fa-solid fa-triangle-exclamation" style="font-size: 1.2rem;"></i>
          <div>
            <strong>Budget Exceeded Alert!</strong> You have spent ${FinTrackUI.formatCurrency(spent, this.currency)} out of your ${FinTrackUI.formatCurrency(totalBudget, this.currency)} monthly budget limits.
          </div>
        </div>
      `;
    } else if (totalBudget > 0 && pct >= 80) {
      alertContainer.innerHTML = `
        <div class="alert-box warning">
          <i class="fa-solid fa-circle-exclamation" style="font-size: 1.2rem;"></i>
          <div>
            <strong>Budget Warning (${pct}% Used)</strong> You are close to reaching your total monthly budget limit of ${FinTrackUI.formatCurrency(totalBudget, this.currency)}.
          </div>
        </div>
      `;
    }
  },

  renderRecentTransactions() {
    const tbody = document.getElementById('dashRecentTxBody');
    if (!tbody) return;

    // Merge income and expenses into unified timeline
    const allTx = [
      ...this.incomes.map(i => ({ ...i, type: 'income', title: i.source })),
      ...this.expenses.map(e => ({ ...e, type: 'expense', title: e.title }))
    ].sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0)).slice(0, 6);

    if (allTx.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">No transactions recorded yet.</td></tr>`;
      return;
    }

    tbody.innerHTML = allTx.map(tx => `
      <tr>
        <td>
          <span class="badge ${tx.type === 'income' ? 'badge-income' : 'badge-expense'}">
            <i class="fa-solid ${tx.type === 'income' ? 'fa-arrow-down-left' : 'fa-arrow-up-right'}"></i> ${tx.type}
          </span>
        </td>
        <td><strong>${tx.title || 'Untitled'}</strong></td>
        <td>${tx.category || 'General'}</td>
        <td>${FinTrackUI.formatDate(tx.date)}</td>
        <td style="font-weight: 700; color: ${tx.type === 'income' ? 'var(--income)' : 'var(--expense)'};">
          ${tx.type === 'income' ? '+' : '-'}${FinTrackUI.formatCurrency(tx.amount, this.currency)}
        </td>
      </tr>
    `).join('');
  },

  renderGoals() {
    const goalsContainer = document.getElementById('dashSavingsGoalsList');
    if (!goalsContainer) return;

    if (this.goals.length === 0) {
      goalsContainer.innerHTML = `<p style="color: var(--text-muted); text-align: center;">No active savings goals.</p>`;
      return;
    }

    goalsContainer.innerHTML = this.goals.map(goal => {
      const target = parseFloat(goal.targetAmount) || 1;
      const current = parseFloat(goal.currentAmount) || 0;
      const pct = Math.min(100, Math.round((current / target) * 100));

      return `
        <div>
          <div style="display: flex; justify-content: space-between; font-weight: 600; font-size: 0.9rem; margin-bottom: 0.25rem;">
            <span>${goal.goalName}</span>
            <span>${pct}%</span>
          </div>
          <div class="progress-bar-container">
            <div class="progress-bar-fill" style="width: ${pct}%;"></div>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 0.8rem; color: var(--text-secondary); margin-top: 0.35rem;">
            <span>${FinTrackUI.formatCurrency(current, this.currency)} of ${FinTrackUI.formatCurrency(target, this.currency)}</span>
            <span>Target: ${FinTrackUI.formatDate(goal.deadline)}</span>
          </div>
        </div>
      `;
    }).join('');
  }
};
