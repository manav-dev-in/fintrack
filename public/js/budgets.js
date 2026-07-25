/**
 * FinTrack - Budgets Planner Controller
 */

let userBudgets = [];
let userExpenses = [];
let currentUid = null;
let userCurrency = 'USD';

document.addEventListener('DOMContentLoaded', () => {
  FinTrackAuth.onAuthStateChanged(async (user) => {
    if (user) {
      currentUid = user.uid;
      const profile = await FinTrackDB.getUserProfile(user.uid);
      if (profile && profile.currency) userCurrency = profile.currency;

      FinTrackDB.subscribeExpenses(user.uid, (items) => {
        userExpenses = items;
        renderBudgets();
      });

      FinTrackDB.subscribeBudgets(user.uid, (items) => {
        userBudgets = items;
        renderBudgets();
      });
    }
  });

  const form = document.getElementById('budgetForm');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const category = document.getElementById('budgetCategory').value;
      const monthlyBudget = document.getElementById('monthlyBudgetAmount').value;
      const saveBtn = document.getElementById('budgetSaveBtn');

      try {
        saveBtn.disabled = true;
        await FinTrackDB.setBudget(currentUid, category, monthlyBudget);
        FinTrackUI.showToast(`Budget for ${category} updated`, 'success');
        FinTrackUI.closeModal('budgetModal');
      } catch (err) {
        FinTrackUI.showToast('Error setting budget: ' + err.message, 'error');
      } finally {
        saveBtn.disabled = false;
      }
    });
  }
});

function openBudgetModal(category = null) {
  document.getElementById('budgetForm').reset();
  if (category) {
    document.getElementById('budgetCategory').value = category;
    const bgt = userBudgets.find(b => b.category === category);
    if (bgt) {
      document.getElementById('monthlyBudgetAmount').value = bgt.monthlyBudget;
    }
  }
  FinTrackUI.openModal('budgetModal');
}

function renderBudgets() {
  const container = document.getElementById('budgetsGrid');
  if (!container) return;

  if (userBudgets.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <i class="fa-solid fa-calculator empty-state-icon"></i>
        <h3 class="empty-state-title">No Monthly Budgets Configured</h3>
        <p>Set spending caps per category to track limits and prevent overspending.</p>
        <button class="btn btn-primary" style="margin-top: 1rem;" onclick="openBudgetModal()">Set Budget</button>
      </div>
    `;
    return;
  }

  // Current month string
  const currentMonthStr = new Date().toISOString().substring(0, 7);

  container.innerHTML = userBudgets.map(bgt => {
    // Calculate total spent for this category in current month
    const categorySpent = userExpenses
      .filter(e => e.category === bgt.category && e.date && e.date.startsWith(currentMonthStr))
      .reduce((acc, e) => acc + (parseFloat(e.amount) || 0), 0);

    const budgetLimit = parseFloat(bgt.monthlyBudget) || 1;
    const remaining = Math.max(0, budgetLimit - categorySpent);
    const pct = Math.round((categorySpent / budgetLimit) * 100);

    let fillClass = '';
    let badgeHtml = `<span class="badge badge-income">On Track (${pct}%)</span>`;

    if (pct >= 100) {
      fillClass = 'danger';
      badgeHtml = `<span class="badge badge-expense"><i class="fa-solid fa-triangle-exclamation"></i> Exceeded (${pct}%)</span>`;
    } else if (pct >= 80) {
      fillClass = 'warning';
      badgeHtml = `<span class="badge badge-warning"><i class="fa-solid fa-circle-exclamation"></i> 80%+ Used</span>`;
    }

    return `
      <div class="card card-hover">
        <div class="card-header">
          <h3 class="card-title"><i class="fa-solid fa-folder-open" style="color: var(--primary);"></i> ${bgt.category}</h3>
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            ${badgeHtml}
            <button class="btn btn-icon btn-outline btn-sm" onclick="openBudgetModal('${bgt.category}')"><i class="fa-solid fa-pen"></i></button>
            <button class="btn btn-icon btn-outline btn-sm" style="color: var(--expense);" onclick="deleteBudgetCategory('${bgt.category}')"><i class="fa-solid fa-trash"></i></button>
          </div>
        </div>

        <div style="margin-bottom: 1rem;">
          <div style="display: flex; justify-content: space-between; font-size: 1.35rem; font-weight: 800; font-family: 'Manrope', sans-serif;">
            <span>${FinTrackUI.formatCurrency(categorySpent, userCurrency)}</span>
            <span style="color: var(--text-muted); font-size: 1.05rem;">Limit: ${FinTrackUI.formatCurrency(budgetLimit, userCurrency)}</span>
          </div>

          <div class="progress-bar-container" style="height: 12px; margin-top: 0.75rem;">
            <div class="progress-bar-fill ${fillClass}" style="width: ${Math.min(100, pct)}%;"></div>
          </div>
        </div>

        <div style="display: flex; justify-content: space-between; font-size: 0.85rem; color: var(--text-secondary); border-top: 1px solid var(--border-color); padding-top: 0.75rem;">
          <span>Remaining: <strong>${FinTrackUI.formatCurrency(remaining, userCurrency)}</strong></span>
          <span>Monthly Cycle</span>
        </div>
      </div>
    `;
  }).join('');
}

function deleteBudgetCategory(category) {
  FinTrackUI.confirmAction({
    title: 'Delete Budget Cap',
    message: `Remove monthly budget limit for ${category}?`,
    confirmText: 'Delete',
    onConfirm: async () => {
      await FinTrackDB.deleteBudget(currentUid, category);
      FinTrackUI.showToast(`Budget for ${category} removed`, 'info');
    }
  });
}
