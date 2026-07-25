/**
 * FinTrack - Financial Reports & Exporter Service
 */

let reportIncomes = [];
let reportExpenses = [];
let userCurrency = 'USD';

document.addEventListener('DOMContentLoaded', () => {
  FinTrackAuth.onAuthStateChanged(async (user) => {
    if (user) {
      const profile = await FinTrackDB.getUserProfile(user.uid);
      if (profile && profile.currency) userCurrency = profile.currency;

      document.getElementById('reportDateRange').textContent = `Generated: ${new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric', day: 'numeric' })}`;

      FinTrackDB.subscribeIncome(user.uid, (items) => {
        reportIncomes = items;
        renderReportSummary();
      });

      FinTrackDB.subscribeExpenses(user.uid, (items) => {
        reportExpenses = items;
        renderReportSummary();
      });
    }
  });
});

function renderReportSummary() {
  const totalInc = reportIncomes.reduce((a, i) => a + (parseFloat(i.amount) || 0), 0);
  const totalExp = reportExpenses.reduce((a, e) => a + (parseFloat(e.amount) || 0), 0);
  const netSavings = totalInc - totalExp;
  const savingsRate = totalInc > 0 ? Math.max(0, Math.round((netSavings / totalInc) * 100)) : 0;

  document.getElementById('reportTotalInc').textContent = FinTrackUI.formatCurrency(totalInc, userCurrency);
  document.getElementById('reportTotalExp').textContent = FinTrackUI.formatCurrency(totalExp, userCurrency);
  document.getElementById('reportNetSavings').textContent = FinTrackUI.formatCurrency(netSavings, userCurrency);
  document.getElementById('reportSavingsRate').textContent = `${savingsRate}%`;

  // Combined ledger
  const allTx = [
    ...reportIncomes.map(i => ({ type: 'Income', title: i.source, category: i.category, date: i.date, amount: parseFloat(i.amount) })),
    ...reportExpenses.map(e => ({ type: 'Expense', title: e.title, category: e.category, date: e.date, amount: parseFloat(e.amount) }))
  ].sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

  const tbody = document.getElementById('reportTxTableBody');
  if (!tbody) return;

  if (allTx.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">No records available.</td></tr>`;
    return;
  }

  tbody.innerHTML = allTx.map(tx => `
    <tr>
      <td><span class="badge ${tx.type === 'Income' ? 'badge-income' : 'badge-expense'}">${tx.type}</span></td>
      <td><strong>${tx.title}</strong></td>
      <td>${tx.category}</td>
      <td>${FinTrackUI.formatDate(tx.date)}</td>
      <td style="font-weight: 700; color: ${tx.type === 'Income' ? 'var(--income)' : 'var(--expense)'};">
        ${tx.type === 'Income' ? '+' : '-'}${FinTrackUI.formatCurrency(tx.amount, userCurrency)}
      </td>
    </tr>
  `).join('');
}

function exportReport(format) {
  const allTx = [
    ...reportIncomes.map(i => ({ Type: 'Income', Title: i.source, Category: i.category, Date: i.date, Amount: i.amount })),
    ...reportExpenses.map(e => ({ Type: 'Expense', Title: e.title, Category: e.category, Date: e.date, Amount: e.amount }))
  ].sort((a, b) => new Date(b.Date || 0) - new Date(a.Date || 0));

  if (format === 'pdf') {
    // Print window for clean native PDF save
    window.print();
    return;
  }

  if (format === 'csv') {
    let csv = 'Type,Title,Category,Date,Amount\n';
    allTx.forEach(row => {
      csv += `"${row.Type}","${row.Title}","${row.Category}","${row.Date}","${row.Amount}"\n`;
    });
    downloadFile(csv, 'FinTrack_Financial_Report.csv', 'text/csv');
    FinTrackUI.showToast('CSV Report Downloaded', 'success');
  }

  if (format === 'excel') {
    let xls = '<table border="1"><tr><th>Type</th><th>Title</th><th>Category</th><th>Date</th><th>Amount</th></tr>';
    allTx.forEach(row => {
      xls += `<tr><td>${row.Type}</td><td>${row.Title}</td><td>${row.Category}</td><td>${row.Date}</td><td>${row.Amount}</td></tr>`;
    });
    xls += '</table>';
    downloadFile(xls, 'FinTrack_Financial_Report.xls', 'application/vnd.ms-excel');
    FinTrackUI.showToast('Excel Report Downloaded', 'success');
  }
}

function downloadFile(content, fileName, contentType) {
  const a = document.createElement('a');
  const file = new Blob([content], { type: contentType });
  a.href = URL.createObjectURL(file);
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(a.href);
}
