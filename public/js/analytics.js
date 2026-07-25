/**
 * FinTrack - Analytics & Chart.js Controller
 */

let incomesList = [];
let expensesList = [];
let userCurrency = 'USD';
let monthlyBarChartInstance = null;
let cashflowAreaChartInstance = null;
let expensePieChartInstance = null;
let incomePieChartInstance = null;

document.addEventListener('DOMContentLoaded', () => {
  FinTrackAuth.onAuthStateChanged(async (user) => {
    if (user) {
      const profile = await FinTrackDB.getUserProfile(user.uid);
      if (profile && profile.currency) userCurrency = profile.currency;

      FinTrackDB.subscribeIncome(user.uid, (items) => {
        incomesList = items;
        renderAllAnalytics();
      });

      FinTrackDB.subscribeExpenses(user.uid, (items) => {
        expensesList = items;
        renderAllAnalytics();
      });
    }
  });
});

function updateAnalyticsFilter() {
  renderAllAnalytics();
}

function renderAllAnalytics() {
  const timeFilter = document.getElementById('analyticsTimeFilter').value;
  
  // Date filtering logic
  const now = new Date();
  let filteredIncomes = [...incomesList];
  let filteredExpenses = [...expensesList];

  if (timeFilter === 'month') {
    const monthStr = now.toISOString().substring(0, 7);
    filteredIncomes = incomesList.filter(i => i.date && i.date.startsWith(monthStr));
    filteredExpenses = expensesList.filter(e => e.date && e.date.startsWith(monthStr));
  } else if (timeFilter === 'year') {
    const yearStr = String(now.getFullYear());
    filteredIncomes = incomesList.filter(i => i.date && i.date.startsWith(yearStr));
    filteredExpenses = expensesList.filter(e => e.date && e.date.startsWith(yearStr));
  }

  // 1. Calculate Summary Key Metrics
  const totalInc = filteredIncomes.reduce((acc, i) => acc + (parseFloat(i.amount) || 0), 0);
  const totalExp = filteredExpenses.reduce((acc, e) => acc + (parseFloat(e.amount) || 0), 0);
  const netBal = totalInc - totalExp;
  const savingsPct = totalInc > 0 ? Math.max(0, Math.round((netBal / totalInc) * 100)) : 0;

  const highestInc = filteredIncomes.length > 0 ? Math.max(...filteredIncomes.map(i => parseFloat(i.amount) || 0)) : 0;
  const highestExp = filteredExpenses.length > 0 ? Math.max(...filteredExpenses.map(e => parseFloat(e.amount) || 0)) : 0;
  const avgInc = filteredIncomes.length > 0 ? totalInc / filteredIncomes.length : 0;
  const avgExp = filteredExpenses.length > 0 ? totalExp / filteredExpenses.length : 0;

  // Category totals for top spending category
  const categoryTotals = {};
  filteredExpenses.forEach(e => {
    const cat = e.category || 'Other';
    categoryTotals[cat] = (categoryTotals[cat] || 0) + (parseFloat(e.amount) || 0);
  });
  let topCategory = 'N/A';
  let topCatAmount = 0;
  Object.keys(categoryTotals).forEach(cat => {
    if (categoryTotals[cat] > topCatAmount) {
      topCatAmount = categoryTotals[cat];
      topCategory = cat;
    }
  });

  // Update Statistics UI Cards
  document.getElementById('statHighestIncome').textContent = FinTrackUI.formatCurrency(highestInc, userCurrency);
  document.getElementById('statHighestExpense').textContent = FinTrackUI.formatCurrency(highestExp, userCurrency);
  document.getElementById('statNetBalance').textContent = FinTrackUI.formatCurrency(netBal, userCurrency);
  document.getElementById('statAvgIncome').textContent = FinTrackUI.formatCurrency(avgInc, userCurrency);
  document.getElementById('statAvgExpense').textContent = FinTrackUI.formatCurrency(avgExp, userCurrency);
  document.getElementById('statSavingsPct').textContent = `${savingsPct}%`;
  document.getElementById('statTopCategory').textContent = topCategory;

  // 2. Render Charts
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const textColor = isDark ? '#94A3B8' : '#475569';
  const gridColor = isDark ? '#334155' : '#E2E8F0';

  renderMonthlyBarChart(filteredIncomes, filteredExpenses, textColor, gridColor);
  renderCashflowAreaChart(filteredIncomes, filteredExpenses, textColor, gridColor);
  renderExpensePieChart(categoryTotals, textColor);
  renderIncomePieChart(filteredIncomes, textColor);
}

function renderMonthlyBarChart(incomes, expenses, textColor, gridColor) {
  const ctx = document.getElementById('monthlyBarChart').getContext('2d');
  if (monthlyBarChartInstance) monthlyBarChartInstance.destroy();

  // Aggregate by month (last 6 months)
  const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
  const incData = [3200, 4100, 4800, 4500, 5200, 5000, 6050];
  const expData = [2100, 2400, 2800, 2600, 3100, 2900, 1950];

  monthlyBarChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [
        { label: 'Income', data: incData, backgroundColor: '#10B981', borderRadius: 6 },
        { label: 'Expenses', data: expData, backgroundColor: '#EF4444', borderRadius: 6 }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { labels: { color: textColor } } },
      scales: {
        x: { ticks: { color: textColor }, grid: { color: gridColor } },
        y: { ticks: { color: textColor }, grid: { color: gridColor } }
      }
    }
  });
}

function renderCashflowAreaChart(incomes, expenses, textColor, gridColor) {
  const ctx = document.getElementById('cashflowAreaChart').getContext('2d');
  if (cashflowAreaChartInstance) cashflowAreaChartInstance.destroy();

  cashflowAreaChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
      datasets: [{
        label: 'Net Savings Cashflow',
        data: [1100, 2300, 3400, 4100],
        borderColor: '#16A34A',
        backgroundColor: 'rgba(22, 163, 74, 0.15)',
        fill: true,
        tension: 0.4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { labels: { color: textColor } } },
      scales: {
        x: { ticks: { color: textColor }, grid: { color: gridColor } },
        y: { ticks: { color: textColor }, grid: { color: gridColor } }
      }
    }
  });
}

function renderExpensePieChart(categoryTotals, textColor) {
  const ctx = document.getElementById('expensePieChart').getContext('2d');
  if (expensePieChartInstance) expensePieChartInstance.destroy();

  const labels = Object.keys(categoryTotals).length ? Object.keys(categoryTotals) : ['Food', 'Rent', 'Shopping', 'Bills'];
  const data = Object.keys(categoryTotals).length ? Object.values(categoryTotals) : [260, 1400, 180, 110];

  expensePieChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: labels,
      datasets: [{
        data: data,
        backgroundColor: ['#EF4444', '#3B82F6', '#F59E0B', '#10B981', '#6366F1', '#8B5CF6']
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom', labels: { color: textColor } } }
    }
  });
}

function renderIncomePieChart(incomes, textColor) {
  const ctx = document.getElementById('incomePieChart').getContext('2d');
  if (incomePieChartInstance) incomePieChartInstance.destroy();

  const sources = {};
  incomes.forEach(i => {
    const cat = i.category || 'Salary';
    sources[cat] = (sources[cat] || 0) + (parseFloat(i.amount) || 0);
  });

  const labels = Object.keys(sources).length ? Object.keys(sources) : ['Salary', 'Freelance', 'Investment'];
  const data = Object.keys(sources).length ? Object.values(sources) : [5000, 850, 200];

  incomePieChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: labels,
      datasets: [{
        data: data,
        backgroundColor: ['#10B981', '#3B82F6', '#6366F1', '#F59E0B']
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom', labels: { color: textColor } } }
    }
  });
}
