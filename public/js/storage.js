/**
 * FinTrack - Firebase Storage Service for User Profile Pictures
 */

const FinTrackStorage = {
  /**
   * Upload Profile Image to Firebase Storage
   */
  async uploadProfileImage(uid, file) {
    if (typeof storage !== 'undefined' && storage) {
      const storageRef = storage.ref(`users/${uid}/profile/${file.name}`);
      const uploadTask = await storageRef.put(file);
      const downloadURL = await uploadTask.ref.getDownloadURL();
      return downloadURL;
    } else {
      // Demo / Local Fallback
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(file);
      });
    }
  }
};
