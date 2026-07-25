/**
 * FinTrack - Firebase Authentication Service
 */

const FinTrackAuth = {
  /**
   * Register new user with Email & Password
   */
  async register(fullName, email, password) {
    if (typeof auth !== 'undefined' && auth) {
      const userCredential = await auth.createUserWithEmailAndPassword(email, password);
      const user = userCredential.user;
      
      // Update Firebase Auth profile
      await user.updateProfile({ displayName: fullName });

      // Create initial Firestore profile document
      if (typeof FinTrackDB !== 'undefined') {
        await FinTrackDB.setUserProfile(user.uid, {
          displayName: fullName,
          email: email,
          currency: 'USD',
          theme: 'light',
          language: 'en',
          createdAt: new Date().toISOString()
        });
      }
      return user;
    } else {
      // Demo / Fallback Mode
      const mockUser = { uid: 'demo-user-123', displayName: fullName, email: email };
      localStorage.setItem('fintrack_demo_user', JSON.stringify(mockUser));
      return mockUser;
    }
  },

  /**
   * Login user with Email & Password
   */
  async login(email, password) {
    if (typeof auth !== 'undefined' && auth) {
      const userCredential = await auth.signInWithEmailAndPassword(email, password);
      return userCredential.user;
    } else {
      // Demo / Fallback Mode
      const mockUser = { uid: 'demo-user-123', displayName: email.split('@')[0], email: email };
      localStorage.setItem('fintrack_demo_user', JSON.stringify(mockUser));
      return mockUser;
    }
  },

  /**
   * Google Sign-In Popup
   */
  async loginWithGoogle() {
    if (typeof auth !== 'undefined' && auth && typeof googleProvider !== 'undefined') {
      const result = await auth.signInWithPopup(googleProvider);
      const user = result.user;

      // Ensure profile exists in Firestore
      if (typeof FinTrackDB !== 'undefined') {
        const profile = await FinTrackDB.getUserProfile(user.uid);
        if (!profile) {
          await FinTrackDB.setUserProfile(user.uid, {
            displayName: user.displayName || 'FinTrack User',
            email: user.email,
            photoURL: user.photoURL || '',
            currency: 'USD',
            theme: 'light',
            language: 'en',
            createdAt: new Date().toISOString()
          });
        }
      }
      return user;
    } else {
      // Demo / Fallback Mode
      const mockUser = { uid: 'demo-user-123', displayName: 'Google User', email: 'demo@fintrack.app' };
      localStorage.setItem('fintrack_demo_user', JSON.stringify(mockUser));
      return mockUser;
    }
  },

  /**
   * Send Password Reset Email
   */
  async resetPassword(email) {
    if (typeof auth !== 'undefined' && auth) {
      await auth.sendPasswordResetEmail(email);
    } else {
      FinTrackUI.showToast('Password reset link simulated for demo', 'info');
    }
  },

  /**
   * Sign Out Current User
   */
  async logout() {
    if (typeof auth !== 'undefined' && auth) {
      await auth.signOut();
    } else {
      localStorage.removeItem('fintrack_demo_user');
    }
    window.location.href = '../pages/login.html';
  },

  /**
   * Listen for Auth State changes
   */
  onAuthStateChanged(callback) {
    if (typeof auth !== 'undefined' && auth) {
      auth.onAuthStateChanged(user => callback(user));
    } else {
      const demoUser = localStorage.getItem('fintrack_demo_user');
      callback(demoUser ? JSON.parse(demoUser) : null);
    }
  },

  /**
   * Check if current page requires authentication guard
   */
  requireAuth() {
    this.onAuthStateChanged(user => {
      const isPublicPage = window.location.pathname.endsWith('index.html') || 
                           window.location.pathname.endsWith('login.html') ||
                           window.location.pathname.endsWith('contact.html') ||
                           window.location.pathname === '/' ||
                           window.location.pathname.endsWith('/FinTrack/');
      if (!user && !isPublicPage) {
        window.location.href = '../pages/login.html';
      }
    });
  }
};
