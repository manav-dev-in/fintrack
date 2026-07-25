/**
 * FinTrack - Income Page Controller
 */

let userIncomeList = [];
let currentUid = null;
let userCurrency = 'USD';

document.addEventListener('DOMContentLoaded', () => {
  FinTrackAuth.onAuthStateChanged(async (user) => {
    if (user) {
      currentUid = user.uid;
      const profile = await FinTrackDB.getUserProfile(user.uid);
      if (profile && profile.currency) userCurrency = profile.currency;

      // Set default date to today in form
      document.getElementById('incomeDate').value = new Date().toISOString().split('T')[0];

      // Realtime subscriber
      FinTrackDB.subscribeIncome(user.uid, (items) => {
        userIncomeList = items;
        filterIncomeTable();
      });

      // Check if URL has ?action=add
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('action') === 'add') {
        openIncomeModal();
      }
    }
  });

  // Bind Form Submit
  const form = document.getElementById('incomeForm');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('incomeId').value;
      const amount = document.getElementById('incomeAmount').value;
      const source = document.getElementById('incomeSource').value.trim();
      const category = document.getElementById('incomeCategory').value;
      const date = document.getElementById('incomeDate').value;
      const notes = document.getElementById('incomeNotes').value.trim();
      const saveBtn = document.getElementById('incomeSaveBtn');

      try {
        saveBtn.disabled = true;
        if (id) {
          await FinTrackDB.updateIncome(currentUid, id, { amount, source, category, date, notes });
          FinTrackUI.showToast('Income updated successfully', 'success');
        } else {
          await FinTrackDB.addIncome(currentUid, { amount, source, category, date, notes });
          FinTrackUI.showToast('Income record added', 'success');
        }
        FinTrackUI.closeModal('incomeModal');
      } catch (err) {
        FinTrackUI.showToast('Error saving income: ' + err.message, 'error');
      } finally {
        saveBtn.disabled = false;
      }
    });
  }
});

function openIncomeModal(id = null) {
  document.getElementById('incomeForm').reset();
  document.getElementById('incomeId').value = '';
  document.getElementById('incomeDate').value = new Date().toISOString().split('T')[0];
  document.getElementById('incomeModalTitle').textContent = id ? 'Edit Income Record' : 'Add Income Record';

  if (id) {
    const item = userIncomeList.find(i => i.id === id);
    if (item) {
      document.getElementById('incomeId').value = item.id;
      document.getElementById('incomeAmount').value = item.amount;
      document.getElementById('incomeSource').value = item.source || '';
      document.getElementById('incomeCategory').value = item.category || 'Salary';
      document.getElementById('incomeDate').value = item.date || '';
      document.getElementById('incomeNotes').value = item.notes || '';
    }
  }

  FinTrackUI.openModal('incomeModal');
}

function filterIncomeTable() {
  const searchQuery = document.getElementById('incomeSearchInput').value.toLowerCase();
  const categoryFilter = document.getElementById('incomeCategoryFilter').value;
  const sortOption = document.getElementById('incomeSortSelect').value;

  let filtered = userIncomeList.filter(item => {
    const matchesSearch = (item.source || '').toLowerCase().includes(searchQuery) ||
                          (item.notes || '').toLowerCase().includes(searchQuery);
    const matchesCat = !categoryFilter || item.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  // Sort
  filtered.sort((a, b) => {
    if (sortOption === 'newest') return new Date(b.date || 0) - new Date(a.date || 0);
    if (sortOption === 'oldest') return new Date(a.date || 0) - new Date(b.date || 0);
    if (sortOption === 'highest') return (parseFloat(b.amount) || 0) - (parseFloat(a.amount) || 0);
    if (sortOption === 'lowest') return (parseFloat(a.amount) || 0) - (parseFloat(b.amount) || 0);
    return 0;
  });

  renderIncomeRows(filtered);
}

function renderIncomeRows(items) {
  const tbody = document.getElementById('incomeTableBody');
  if (!tbody) return;

  if (items.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 2rem;">No income records found.</td></tr>`;
    return;
  }

  tbody.innerHTML = items.map(item => `
    <tr>
      <td style="font-weight: 700; color: var(--income);">${FinTrackUI.formatCurrency(item.amount, userCurrency)}</td>
      <td><strong>${item.source}</strong></td>
      <td><span class="badge badge-income">${item.category}</span></td>
      <td>${FinTrackUI.formatDate(item.date)}</td>
      <td style="color: var(--text-secondary); font-size: 0.875rem;">${item.notes || '—'}</td>
      <td style="text-align: right;">
        <button class="btn btn-icon btn-outline btn-sm" onclick="openIncomeModal('${item.id}')" title="Edit"><i class="fa-solid fa-pen"></i></button>
        <button class="btn btn-icon btn-outline btn-sm" style="color: var(--expense);" onclick="deleteIncomeRecord('${item.id}')" title="Delete"><i class="fa-solid fa-trash"></i></button>
      </td>
    </tr>
  `).join('');
}

function deleteIncomeRecord(id) {
  FinTrackUI.confirmAction({
    title: 'Delete Income Record',
    message: 'Are you sure you want to delete this income entry? This action cannot be undone.',
    confirmText: 'Delete',
    onConfirm: async () => {
      await FinTrackDB.deleteIncome(currentUid, id);
      FinTrackUI.showToast('Income entry deleted', 'info');
    }
  });
}
