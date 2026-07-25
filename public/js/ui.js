/**
 * FinTrack - UI Utilities & Formatting Helpers
 */

const FinTrackUI = {
  /**
   * Format numbers to currency (e.g. $1,250.00 or €1,250.00)
   */
  formatCurrency(amount, currency = 'USD') {
    const symbols = { USD: '$', EUR: '€', GBP: '£', INR: '₹', CAD: 'CA$', AUD: 'A$' };
    const symbol = symbols[currency] || '$';
    const num = parseFloat(amount || 0);
    return `${symbol}${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  },

  /**
   * Format date strings to user-friendly representation
   */
  formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  },

  /**
   * Show Toast Notification
   */
  showToast(message, type = 'success', duration = 3500) {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let iconClass = 'fa-check-circle';
    if (type === 'error') iconClass = 'fa-exclamation-circle';
    if (type === 'warning') iconClass = 'fa-triangle-exclamation';
    if (type === 'info') iconClass = 'fa-info-circle';

    toast.innerHTML = `
      <i class="fa-solid ${iconClass}"></i>
      <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },

  /**
   * Open Modal
   */
  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  },

  /**
   * Close Modal
   */
  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    }
  },

  /**
   * Show Confirmation Modal
   */
  confirmAction({ title, message, confirmText = 'Delete', confirmClass = 'btn-danger', onConfirm }) {
    let confirmModal = document.getElementById('globalConfirmModal');
    if (!confirmModal) {
      confirmModal = document.createElement('div');
      confirmModal.id = 'globalConfirmModal';
      confirmModal.className = 'modal-backdrop';
      confirmModal.innerHTML = `
        <div class="modal">
          <div class="modal-header">
            <h3 class="modal-title" id="confirmModalTitle">Confirm Action</h3>
            <button class="btn btn-icon btn-outline btn-sm" onclick="FinTrackUI.closeModal('globalConfirmModal')">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
          <div class="modal-body">
            <p id="confirmModalMessage" style="color: var(--text-secondary);">Are you sure?</p>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="FinTrackUI.closeModal('globalConfirmModal')">Cancel</button>
            <button class="btn" id="confirmModalBtn">Confirm</button>
          </div>
        </div>
      `;
      document.body.appendChild(confirmModal);
    }

    document.getElementById('confirmModalTitle').textContent = title;
    document.getElementById('confirmModalMessage').textContent = message;
    const btn = document.getElementById('confirmModalBtn');
    btn.textContent = confirmText;
    btn.className = `btn ${confirmClass}`;

    btn.onclick = async () => {
      FinTrackUI.closeModal('globalConfirmModal');
      if (onConfirm) await onConfirm();
    };

    FinTrackUI.openModal('globalConfirmModal');
  }
};
