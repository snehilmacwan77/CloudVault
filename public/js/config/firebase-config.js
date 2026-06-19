/**
 * CloudVault — Firebase Configuration
 * Replace the placeholder values with your Firebase project credentials.
 * Get these from: Firebase Console → Project Settings → General → Your Apps → Web App
 */

const firebaseConfig = {
  apiKey: "AIzaSyD7tz8b3V4Qr47oLjq3kCRjRLynJ9jB4MA",
  authDomain: "cloudvault-4f039.firebaseapp.com",
  projectId: "cloudvault-4f039",
  storageBucket: "cloudvault-4f039.firebasestorage.app",
  messagingSenderId: "949610378004",
  appId: "1:949610378004:web:c60d07db949fd089018801",
  measurementId: "G-7QFG9SF407"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Export services
const auth = firebase.auth();
const db = firebase.firestore();
const functions = firebase.functions();

// Use emulators in development (uncomment for local testing)
// if (location.hostname === 'localhost') {
//   auth.useEmulator('http://localhost:9099');
//   db.useEmulator('localhost', 8080);
//   functions.useEmulator('localhost', 5001);
// }

// Set persistence to LOCAL so user stays logged in across tabs/refreshes
auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);

console.log('🔥 Firebase initialized');
