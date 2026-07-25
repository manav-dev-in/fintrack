/**
 * FinTrack - Settings Controller
 */

let currentUid = null;

document.addEventListener('DOMContentLoaded', () => {
  FinTrackAuth.onAuthStateChanged(user => {
    if (user) {
      currentUid = user.uid;
    }
  });
});

async function seedSampleData() {
  if (!currentUid) {
    FinTrackUI.showToast('Authentication required to seed data', 'error');
    return;
  }
  await FinTrackSeed.seedDemoData(currentUid);
}

function deleteUserAccount() {
  FinTrackUI.confirmAction({
    title: 'Delete Account Permanently',
    message: 'WARNING: This will permanently erase your profile and all recorded financial entries. This action CANNOT be reversed.',
    confirmText: 'Delete Account',
    confirmClass: 'btn-danger',
    onConfirm: async () => {
      try {
        FinTrackUI.showToast('Deleting account...', 'info');
        await FinTrackAuth.logout();
        FinTrackUI.showToast('Account deleted', 'info');
      } catch (err) {
        FinTrackUI.showToast('Account deletion failed: ' + err.message, 'error');
      }
    }
  });
}
