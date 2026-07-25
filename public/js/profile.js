/**
 * FinTrack - Profile Page Controller
 */

let currentUid = null;

document.addEventListener('DOMContentLoaded', () => {
  FinTrackAuth.onAuthStateChanged(async (user) => {
    if (user) {
      currentUid = user.uid;
      const profile = await FinTrackDB.getUserProfile(user.uid);
      
      document.getElementById('profileName').value = (profile && profile.displayName) || user.displayName || '';
      document.getElementById('profileEmail').value = user.email || (profile && profile.email) || '';
      if (profile && profile.currency) document.getElementById('profileCurrency').value = profile.currency;
      if (profile && profile.timeZone) document.getElementById('profileTimeZone').value = profile.timeZone;
      if (profile && profile.language) document.getElementById('profileLanguage').value = profile.language;

      const avatarImg = document.getElementById('profileAvatarImg');
      if (profile && profile.photoURL) {
        avatarImg.src = profile.photoURL;
      }
    }
  });

  const form = document.getElementById('profileForm');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const displayName = document.getElementById('profileName').value.trim();
      const currency = document.getElementById('profileCurrency').value;
      const timeZone = document.getElementById('profileTimeZone').value;
      const language = document.getElementById('profileLanguage').value;
      const saveBtn = document.getElementById('profileSaveBtn');

      try {
        saveBtn.disabled = true;
        await FinTrackDB.setUserProfile(currentUid, { displayName, currency, timeZone, language });
        FinTrackUI.showToast('Profile updated successfully!', 'success');
      } catch (err) {
        FinTrackUI.showToast('Error updating profile: ' + err.message, 'error');
      } finally {
        saveBtn.disabled = false;
      }
    });
  }
});

async function handleAvatarUpload(input) {
  if (!input.files || !input.files[0]) return;
  const file = input.files[0];

  try {
    FinTrackUI.showToast('Uploading profile image...', 'info');
    const downloadURL = await FinTrackStorage.uploadProfileImage(currentUid, file);
    await FinTrackDB.setUserProfile(currentUid, { photoURL: downloadURL });
    document.getElementById('profileAvatarImg').src = downloadURL;
    FinTrackUI.showToast('Avatar picture updated!', 'success');
  } catch (err) {
    FinTrackUI.showToast('Avatar upload failed: ' + err.message, 'error');
  }
}
