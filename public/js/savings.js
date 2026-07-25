/**
 * FinTrack - Savings & Goals Controller
 */

let userGoals = [];
let userIncomes = [];
let userExpenses = [];
let currentUid = null;
let userCurrency = 'USD';

document.addEventListener('DOMContentLoaded', () => {
  FinTrackAuth.onAuthStateChanged(async (user) => {
    if (user) {
      currentUid = user.uid;
      const profile = await FinTrackDB.getUserProfile(user.uid);
      if (profile && profile.currency) userCurrency = profile.currency;

      FinTrackDB.subscribeIncome(user.uid, (items) => {
        userIncomes = items;
        recalculateSavingsMetrics();
      });

      FinTrackDB.subscribeExpenses(user.uid, (items) => {
        userExpenses = items;
        recalculateSavingsMetrics();
      });

      FinTrackDB.subscribeSavingsGoals(user.uid, (items) => {
        userGoals = items;
        renderGoalsCards();
      });
    }
  });

  const form = document.getElementById('goalForm');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('goalId').value;
      const goalName = document.getElementById('goalName').value.trim();
      const targetAmount = document.getElementById('targetAmount').value;
      const currentAmount = document.getElementById('currentAmount').value;
      const deadline = document.getElementById('goalDeadline').value;
      const saveBtn = document.getElementById('goalSaveBtn');

      try {
        saveBtn.disabled = true;
        if (id) {
          await FinTrackDB.updateSavingsGoal(currentUid, id, { goalName, targetAmount, currentAmount, deadline });
          FinTrackUI.showToast('Savings goal updated', 'success');
        } else {
          await FinTrackDB.addSavingsGoal(currentUid, { goalName, targetAmount, currentAmount, deadline });
          FinTrackUI.showToast('Savings goal created', 'success');
        }
        FinTrackUI.closeModal('goalModal');
      } catch (err) {
        FinTrackUI.showToast('Error saving goal: ' + err.message, 'error');
      } finally {
        saveBtn.disabled = false;
      }
    });
  }
});

function recalculateSavingsMetrics() {
  const totalInc = userIncomes.reduce((acc, i) => acc + (parseFloat(i.amount) || 0), 0);
  const totalExp = userExpenses.reduce((acc, e) => acc + (parseFloat(e.amount) || 0), 0);
  const netSavings = totalInc - totalExp;

  // Monthly current savings
  const currentMonthStr = new Date().toISOString().substring(0, 7);
  const monthlyInc = userIncomes.filter(i => i.date && i.date.startsWith(currentMonthStr)).reduce((a, i) => a + (parseFloat(i.amount) || 0), 0);
  const monthlyExp = userExpenses.filter(e => e.date && e.date.startsWith(currentMonthStr)).reduce((a, e) => a + (parseFloat(e.amount) || 0), 0);
  const monthlySavings = monthlyInc - monthlyExp;

  // Average monthly savings (assuming 6 months sample)
  const avgMonthlySavings = Math.max(0, netSavings / 6);
  const savingsRate = totalInc > 0 ? Math.max(0, Math.round((netSavings / totalInc) * 100)) : 0;

  document.getElementById('savingsTotalVal').textContent = FinTrackUI.formatCurrency(netSavings, userCurrency);
  document.getElementById('savingsMonthlyVal').textContent = FinTrackUI.formatCurrency(monthlySavings, userCurrency);
  document.getElementById('savingsAvgVal').textContent = FinTrackUI.formatCurrency(avgMonthlySavings, userCurrency);
  document.getElementById('savingsRateVal').textContent = `${savingsRate}%`;
}

function openGoalModal(id = null) {
  document.getElementById('goalForm').reset();
  document.getElementById('goalId').value = '';
  document.getElementById('goalModalTitle').textContent = id ? 'Edit Savings Goal' : 'Create Savings Goal';

  if (id) {
    const goal = userGoals.find(g => g.id === id);
    if (goal) {
      document.getElementById('goalId').value = goal.id;
      document.getElementById('goalName').value = goal.goalName || '';
      document.getElementById('targetAmount').value = goal.targetAmount || '';
      document.getElementById('currentAmount').value = goal.currentAmount || 0;
      document.getElementById('goalDeadline').value = goal.deadline || '';
    }
  }

  FinTrackUI.openModal('goalModal');
}

function renderGoalsCards() {
  const container = document.getElementById('savingsGoalsGrid');
  if (!container) return;

  if (userGoals.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <i class="fa-solid fa-piggy-bank empty-state-icon"></i>
        <h3 class="empty-state-title">No Savings Goals Yet</h3>
        <p>Set a target amount and deadline to start tracking your savings velocity.</p>
        <button class="btn btn-primary" style="margin-top: 1rem;" onclick="openGoalModal()">Create Goal</button>
      </div>
    `;
    return;
  }

  container.innerHTML = userGoals.map(goal => {
    const target = parseFloat(goal.targetAmount) || 1;
    const current = parseFloat(goal.currentAmount) || 0;
    const pct = Math.min(100, Math.round((current / target) * 100));
    const remaining = Math.max(0, target - current);

    // Calculate estimated completion date based on average $500/mo velocity if target not reached
    let estCompletionText = 'Completed! 🎉';
    if (pct < 100) {
      const monthsNeeded = Math.ceil(remaining / 500);
      const estDate = new Date();
      estDate.setMonth(estDate.getMonth() + monthsNeeded);
      estCompletionText = `Est. Completion: ${estDate.toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}`;
    }

    return `
      <div class="card card-hover">
        <div class="card-header">
          <h3 class="card-title"><i class="fa-solid fa-bullseye" style="color: var(--primary);"></i> ${goal.goalName}</h3>
          <div style="display: flex; gap: 0.4rem;">
            <button class="btn btn-icon btn-outline btn-sm" onclick="openGoalModal('${goal.id}')"><i class="fa-solid fa-pen"></i></button>
            <button class="btn btn-icon btn-outline btn-sm" style="color: var(--expense);" onclick="deleteGoalRecord('${goal.id}')"><i class="fa-solid fa-trash"></i></button>
          </div>
        </div>

        <div style="margin-bottom: 1rem;">
          <div style="display: flex; justify-content: space-between; font-size: 1.5rem; font-weight: 800; font-family: 'Manrope', sans-serif;">
            <span style="color: var(--primary);">${FinTrackUI.formatCurrency(current, userCurrency)}</span>
            <span style="color: var(--text-muted); font-size: 1.1rem;">of ${FinTrackUI.formatCurrency(target, userCurrency)}</span>
          </div>

          <div class="progress-bar-container" style="height: 12px; margin-top: 0.75rem;">
            <div class="progress-bar-fill" style="width: ${pct}%;"></div>
          </div>
        </div>

        <div style="display: flex; justify-content: space-between; font-size: 0.85rem; color: var(--text-secondary); border-top: 1px solid var(--border-color); padding-top: 0.75rem;">
          <span><i class="fa-solid fa-calendar"></i> Target: ${FinTrackUI.formatDate(goal.deadline)}</span>
          <span style="font-weight: 600; color: var(--primary);">${estCompletionText}</span>
        </div>
      </div>
    `;
  }).join('');
}

function deleteGoalRecord(id) {
  FinTrackUI.confirmAction({
    title: 'Delete Savings Goal',
    message: 'Are you sure you want to remove this savings goal target?',
    confirmText: 'Delete',
    onConfirm: async () => {
      await FinTrackDB.deleteSavingsGoal(currentUid, id);
      FinTrackUI.showToast('Savings goal deleted', 'info');
    }
  });
}
