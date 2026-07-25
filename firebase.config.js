/**
 * FinTrack - Firebase Configuration & Initialization
 * Project: fintrack-94303
 */

const firebaseConfig = {
  apiKey: "AIzaSyDGTqoMvCpleOoAq5rXvsxsLv6cc8q4ra0",
  authDomain: "fintrack-94303.firebaseapp.com",
  projectId: "fintrack-94303",
  storageBucket: "fintrack-94303.firebasestorage.app",
  messagingSenderId: "788345178274",
  appId: "1:788345178274:web:268dfb64718d2ab5aa2ffb",
  measurementId: "G-FHJMR4KR4J"
};

// Check if Firebase compat script is loaded
let app, auth, db, storage, analytics, googleProvider;

if (typeof firebase !== 'undefined') {
  if (!firebase.apps.length) {
    app = firebase.initializeApp(firebaseConfig);
  } else {
    app = firebase.app();
  }
  
  auth = firebase.auth();
  db = firebase.firestore();
  storage = firebase.storage();
  
  if (firebase.analytics) {
    analytics = firebase.analytics();
  }

  googleProvider = new firebase.auth.GoogleAuthProvider();

  // Enable persistence in Firestore for offline support
  db.enablePersistence().catch((err) => {
    if (err.code === 'failed-precondition') {
      console.warn('Firestore persistence failed: Multiple tabs open');
    } else if (err.code === 'unimplemented') {
      console.warn('Firestore persistence unsupported in browser');
    }
  });
} else {
  console.warn('Firebase script tags not loaded. Application running in Mock/Demo Mode.');
}
