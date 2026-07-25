/**
 * FinTrack - Expenses Page Controller
 */

let userExpensesList = [];
let currentUid = null;
let userCurrency = 'USD';

document.addEventListener('DOMContentLoaded', () => {
  FinTrackAuth.onAuthStateChanged(async (user) => {
    if (user) {
      currentUid = user.uid;
      const profile = await FinTrackDB.getUserProfile(user.uid);
      if (profile && profile.currency) userCurrency = profile.currency;

      document.getElementById('expenseDate').value = new Date().toISOString().split('T')[0];

      FinTrackDB.subscribeExpenses(user.uid, (items) => {
        userExpensesList = items;
        filterExpenseTable();
      });

      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('action') === 'add') {
        openExpenseModal();
      }
    }
  });

  const form = document.getElementById('expenseForm');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('expenseId').value;
      const amount = document.getElementById('expenseAmount').value;
      const title = document.getElementById('expenseTitle').value.trim();
      const category = document.getElementById('expenseCategory').value;
      const reason = document.getElementById('expenseReason').value.trim();
      const necessary = document.getElementById('expenseNecessary').checked;
      const date = document.getElementById('expenseDate').value;
      const notes = document.getElementById('expenseNotes').value.trim();
      const saveBtn = document.getElementById('expenseSaveBtn');

      try {
        saveBtn.disabled = true;
        if (id) {
          await FinTrackDB.updateExpense(currentUid, id, { amount, title, category, reason, necessary, date, notes });
          FinTrackUI.showToast('Expense record updated', 'success');
        } else {
          await FinTrackDB.addExpense(currentUid, { amount, title, category, reason, necessary, date, notes });
          FinTrackUI.showToast('Expense entry saved', 'success');
        }
        FinTrackUI.closeModal('expenseModal');
      } catch (err) {
        FinTrackUI.showToast('Error saving expense: ' + err.message, 'error');
      } finally {
        saveBtn.disabled = false;
      }
    });
  }
});

function openExpenseModal(id = null) {
  document.getElementById('expenseForm').reset();
  document.getElementById('expenseId').value = '';
  document.getElementById('expenseDate').value = new Date().toISOString().split('T')[0];
  document.getElementById('expenseNecessary').checked = true;
  document.getElementById('expenseModalTitle').textContent = id ? 'Edit Expense Record' : 'Add Expense Record';

  if (id) {
    const item = userExpensesList.find(e => e.id === id);
    if (item) {
      document.getElementById('expenseId').value = item.id;
      document.getElementById('expenseAmount').value = item.amount;
      document.getElementById('expenseTitle').value = item.title || '';
      document.getElementById('expenseCategory').value = item.category || 'Food';
      document.getElementById('expenseReason').value = item.reason || '';
      document.getElementById('expenseNecessary').checked = item.necessary !== false;
      document.getElementById('expenseDate').value = item.date || '';
      document.getElementById('expenseNotes').value = item.notes || '';
    }
  }

  FinTrackUI.openModal('expenseModal');
}

function filterExpenseTable() {
  const searchQuery = document.getElementById('expenseSearchInput').value.toLowerCase();
  const categoryFilter = document.getElementById('expenseCategoryFilter').value;
  const necessityFilter = document.getElementById('expenseNecessityFilter').value;
  const sortOption = document.getElementById('expenseSortSelect').value;

  let filtered = userExpensesList.filter(item => {
    const matchesSearch = (item.title || '').toLowerCase().includes(searchQuery) ||
                          (item.reason || '').toLowerCase().includes(searchQuery) ||
                          (item.notes || '').toLowerCase().includes(searchQuery);
    const matchesCat = !categoryFilter || item.category === categoryFilter;
    const matchesNec = necessityFilter === '' || String(item.necessary) === necessityFilter;
    return matchesSearch && matchesCat && matchesNec;
  });

  filtered.sort((a, b) => {
    if (sortOption === 'newest') return new Date(b.date || 0) - new Date(a.date || 0);
    if (sortOption === 'oldest') return new Date(a.date || 0) - new Date(b.date || 0);
    if (sortOption === 'highest') return (parseFloat(b.amount) || 0) - (parseFloat(a.amount) || 0);
    if (sortOption === 'lowest') return (parseFloat(a.amount) || 0) - (parseFloat(b.amount) || 0);
    return 0;
  });

  renderExpenseRows(filtered);
}

function renderExpenseRows(items) {
  const tbody = document.getElementById('expenseTableBody');
  if (!tbody) return;

  if (items.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 2rem;">No expense records found.</td></tr>`;
    return;
  }

  tbody.innerHTML = items.map(item => `
    <tr>
      <td style="font-weight: 700; color: var(--expense);">${FinTrackUI.formatCurrency(item.amount, userCurrency)}</td>
      <td><strong>${item.title || 'Untitled Expense'}</strong></td>
      <td><span class="badge badge-expense">${item.category}</span></td>
      <td>
        <span class="badge ${item.necessary ? 'badge-income' : 'badge-warning'}">
          ${item.necessary ? '<i class="fa-solid fa-check"></i> Essential' : '<i class="fa-solid fa-circle-info"></i> Discretionary'}
        </span>
      </td>
      <td>${FinTrackUI.formatDate(item.date)}</td>
      <td style="color: var(--text-secondary); font-size: 0.875rem;">${item.reason || item.notes || '—'}</td>
      <td style="text-align: right;">
        <button class="btn btn-icon btn-outline btn-sm" onclick="openExpenseModal('${item.id}')" title="Edit"><i class="fa-solid fa-pen"></i></button>
        <button class="btn btn-icon btn-outline btn-sm" style="color: var(--expense);" onclick="deleteExpenseRecord('${item.id}')" title="Delete"><i class="fa-solid fa-trash"></i></button>
      </td>
    </tr>
  `).join('');
}

function deleteExpenseRecord(id) {
  FinTrackUI.confirmAction({
    title: 'Delete Expense Record',
    message: 'Are you sure you want to delete this expense entry? This action cannot be undone.',
    confirmText: 'Delete',
    onConfirm: async () => {
      await FinTrackDB.deleteExpense(currentUid, id);
      FinTrackUI.showToast('Expense entry deleted', 'info');
    }
  });
}
