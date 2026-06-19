/**
 * CloudVault — Authentication Service
 * Wraps Firebase Auth for signup, login, logout, password reset, and auth state.
 */

const AuthService = {
  /**
   * Sign up with email, password, and display name
   */
  async signUp(email, password, displayName) {
    try {
      const credential = await auth.createUserWithEmailAndPassword(email, password);
      await credential.user.updateProfile({ displayName });
      
      // Create user document in Firestore
      await db.collection('users').doc(credential.user.uid).set({
        displayName,
        email,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        totalFiles: 0,
        totalSize: 0
      });

      return { success: true, user: credential.user };
    } catch (error) {
      return { success: false, error: this._parseError(error) };
    }
  },

  /**
   * Sign in with email and password
   */
  async signIn(email, password) {
    try {
      const credential = await auth.signInWithEmailAndPassword(email, password);
      return { success: true, user: credential.user };
    } catch (error) {
      return { success: false, error: this._parseError(error) };
    }
  },

  /**
   * Sign out current user
   */
  async signOut() {
    try {
      await auth.signOut();
      return { success: true };
    } catch (error) {
      return { success: false, error: this._parseError(error) };
    }
  },

  /**
   * Send password reset email
   */
  async resetPassword(email) {
    try {
      await auth.sendPasswordResetEmail(email);
      return { success: true };
    } catch (error) {
      return { success: false, error: this._parseError(error) };
    }
  },

  /**
   * Update user display name
   */
  async updateDisplayName(newName) {
    try {
      const user = auth.currentUser;
      if (!user) throw new Error('No user logged in');
      
      await user.updateProfile({ displayName: newName });
      await db.collection('users').doc(user.uid).update({ displayName: newName });
      
      return { success: true };
    } catch (error) {
      return { success: false, error: this._parseError(error) };
    }
  },

  /**
   * Update user password
   */
  async updatePassword(currentPassword, newPassword) {
    try {
      const user = auth.currentUser;
      if (!user) throw new Error('No user logged in');

      // Re-authenticate first
      const credential = firebase.auth.EmailAuthProvider.credential(user.email, currentPassword);
      await user.reauthenticateWithCredential(credential);
      await user.updatePassword(newPassword);
      
      return { success: true };
    } catch (error) {
      return { success: false, error: this._parseError(error) };
    }
  },

  /**
   * Listen for auth state changes
   */
  onAuthChange(callback) {
    return auth.onAuthStateChanged(callback);
  },

  /**
   * Get the current user
   */
  getCurrentUser() {
    return auth.currentUser;
  },

  /**
   * Parse Firebase auth errors into user-friendly messages
   */
  _parseError(error) {
    const errorMap = {
      'auth/user-not-found': 'No account found with this email address.',
      'auth/wrong-password': 'Incorrect password. Please try again.',
      'auth/email-already-in-use': 'This email is already registered. Try logging in.',
      'auth/weak-password': 'Password should be at least 6 characters.',
      'auth/invalid-email': 'Please enter a valid email address.',
      'auth/too-many-requests': 'Too many attempts. Please try again later.',
      'auth/network-request-failed': 'Network error. Check your connection.',
      'auth/requires-recent-login': 'Please log out and log back in, then try again.',
      'auth/invalid-credential': 'Invalid email or password. Please try again.'
    };
    return errorMap[error.code] || error.message || 'An unexpected error occurred.';
  }
};
