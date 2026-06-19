/**
 * CloudVault — Auth Page
 * Login, Signup, and Forgot Password views.
 */

const AuthPage = {
  _currentView: 'login', // 'login' | 'signup' | 'forgot'

  render() {
    return `
      <div class="auth-container">
        <div class="auth-bg-orbs">
          <div class="orb orb-1"></div>
          <div class="orb orb-2"></div>
          <div class="orb orb-3"></div>
        </div>

        <div class="auth-card" id="auth-card">
          <div class="auth-header">
            <div class="auth-logo">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>
              </svg>
            </div>
            <h1>CloudVault</h1>
            <p id="auth-subtitle">Sign in to manage your files</p>
          </div>

          <div id="auth-form-container">
            ${this._renderLoginView()}
          </div>
        </div>
      </div>
    `;
  },

  _renderLoginView() {
    return `
      <div class="auth-tabs" id="auth-tabs">
        <div class="auth-tab-indicator" id="auth-tab-indicator"></div>
        <button class="auth-tab active" id="tab-login" onclick="AuthPage.switchTab('login')">Sign In</button>
        <button class="auth-tab" id="tab-signup" onclick="AuthPage.switchTab('signup')">Sign Up</button>
      </div>

      <form class="auth-form" id="auth-form" onsubmit="AuthPage.handleSubmit(event)">
        <div id="auth-fields">
          ${this._getFields('login')}
        </div>

        <div class="auth-actions" id="auth-actions">
          <label class="auth-remember">
            <input type="checkbox" checked> Remember me
          </label>
          <a class="auth-forgot" onclick="AuthPage.showForgotPassword()">Forgot password?</a>
        </div>

        <button type="submit" class="btn btn-primary auth-submit" id="auth-submit-btn">
          Sign In
        </button>
      </form>

      <div class="auth-footer" id="auth-footer">
        <p>Don't have an account? <a onclick="AuthPage.switchTab('signup')">Create one</a></p>
      </div>
    `;
  },

  _getFields(view) {
    if (view === 'signup') {
      return `
        <div class="input-group">
          <label for="auth-name">Full Name</label>
          <div class="input-icon-wrapper">
            <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            <input type="text" class="input" id="auth-name" placeholder="John Doe" required>
          </div>
        </div>
        <div class="input-group">
          <label for="auth-email">Email Address</label>
          <div class="input-icon-wrapper">
            <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            <input type="email" class="input" id="auth-email" placeholder="you@example.com" required>
          </div>
        </div>
        <div class="input-group">
          <label for="auth-password">Password</label>
          <div class="input-icon-wrapper">
            <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            <input type="password" class="input" id="auth-password" placeholder="At least 6 characters" required minlength="6">
            <button type="button" class="input-action" onclick="AuthPage.togglePassword('auth-password')">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            </button>
          </div>
        </div>
        <div class="input-group">
          <label for="auth-confirm-password">Confirm Password</label>
          <div class="input-icon-wrapper">
            <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            <input type="password" class="input" id="auth-confirm-password" placeholder="Repeat your password" required minlength="6">
          </div>
        </div>
      `;
    }

    return `
      <div class="input-group">
        <label for="auth-email">Email Address</label>
        <div class="input-icon-wrapper">
          <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
          <input type="email" class="input" id="auth-email" placeholder="you@example.com" required>
        </div>
      </div>
      <div class="input-group">
        <label for="auth-password">Password</label>
        <div class="input-icon-wrapper">
          <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          <input type="password" class="input" id="auth-password" placeholder="Enter your password" required>
          <button type="button" class="input-action" onclick="AuthPage.togglePassword('auth-password')">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
        </div>
      </div>
    `;
  },

  switchTab(view) {
    this._currentView = view;
    const indicator = document.getElementById('auth-tab-indicator');
    const tabLogin = document.getElementById('tab-login');
    const tabSignup = document.getElementById('tab-signup');
    const fields = document.getElementById('auth-fields');
    const actions = document.getElementById('auth-actions');
    const submitBtn = document.getElementById('auth-submit-btn');
    const footer = document.getElementById('auth-footer');
    const subtitle = document.getElementById('auth-subtitle');

    if (view === 'signup') {
      indicator.classList.add('right');
      tabLogin.classList.remove('active');
      tabSignup.classList.add('active');
      fields.innerHTML = this._getFields('signup');
      actions.style.display = 'none';
      submitBtn.textContent = 'Create Account';
      footer.innerHTML = `<p>Already have an account? <a onclick="AuthPage.switchTab('login')">Sign in</a></p>`;
      subtitle.textContent = 'Create your free account';
    } else {
      indicator.classList.remove('right');
      tabLogin.classList.add('active');
      tabSignup.classList.remove('active');
      fields.innerHTML = this._getFields('login');
      actions.style.display = 'flex';
      submitBtn.textContent = 'Sign In';
      footer.innerHTML = `<p>Don't have an account? <a onclick="AuthPage.switchTab('signup')">Create one</a></p>`;
      subtitle.textContent = 'Sign in to manage your files';
    }
  },

  showForgotPassword() {
    this._currentView = 'forgot';
    const container = document.getElementById('auth-form-container');
    const subtitle = document.getElementById('auth-subtitle');
    subtitle.textContent = 'Reset your password';

    container.innerHTML = `
      <a class="auth-back-btn" onclick="AuthPage.showLoginForm()">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
        Back to Sign In
      </a>
      <form class="auth-form" onsubmit="AuthPage.handleForgotPassword(event)">
        <div class="input-group">
          <label for="forgot-email">Email Address</label>
          <div class="input-icon-wrapper">
            <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            <input type="email" class="input" id="forgot-email" placeholder="you@example.com" required>
          </div>
        </div>
        <p class="text-sm text-muted">We'll send you a link to reset your password.</p>
        <button type="submit" class="btn btn-primary auth-submit" id="forgot-submit-btn">
          Send Reset Link
        </button>
      </form>
    `;
  },

  showLoginForm() {
    this._currentView = 'login';
    const container = document.getElementById('auth-form-container');
    const subtitle = document.getElementById('auth-subtitle');
    subtitle.textContent = 'Sign in to manage your files';
    container.innerHTML = this._renderLoginView();
  },

  async handleSubmit(event) {
    event.preventDefault();
    const btn = document.getElementById('auth-submit-btn');
    const email = document.getElementById('auth-email').value.trim();
    const password = document.getElementById('auth-password').value;

    Loader.setButtonLoading(btn, true);

    let result;
    if (this._currentView === 'signup') {
      const name = document.getElementById('auth-name').value.trim();
      const confirmPassword = document.getElementById('auth-confirm-password').value;

      if (password !== confirmPassword) {
        Toast.error('Password Mismatch', 'Passwords do not match.');
        Loader.setButtonLoading(btn, false, 'Create Account');
        return;
      }

      result = await AuthService.signUp(email, password, name);
      if (result.success) {
        Toast.success('Welcome!', 'Your account has been created.');
      }
    } else {
      result = await AuthService.signIn(email, password);
      if (result.success) {
        Toast.success('Welcome back!', 'You have been signed in.');
      }
    }

    if (!result.success) {
      Toast.error('Authentication Failed', result.error);
      Loader.setButtonLoading(btn, false, this._currentView === 'signup' ? 'Create Account' : 'Sign In');
    }
    // On success, auth state listener in app.js will redirect to dashboard
  },

  async handleForgotPassword(event) {
    event.preventDefault();
    const btn = document.getElementById('forgot-submit-btn');
    const email = document.getElementById('forgot-email').value.trim();

    Loader.setButtonLoading(btn, true);

    const result = await AuthService.resetPassword(email);
    if (result.success) {
      const container = document.getElementById('auth-form-container');
      container.innerHTML = `
        <div style="text-align:center">
          <div class="auth-success-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <h3 style="margin-bottom:var(--space-3)">Check Your Email</h3>
          <p class="text-sm text-muted" style="margin-bottom:var(--space-6)">We've sent a password reset link to <strong style="color:var(--color-text-primary)">${email}</strong></p>
          <button class="btn btn-secondary" onclick="AuthPage.showLoginForm()">Back to Sign In</button>
        </div>
      `;
    } else {
      Toast.error('Reset Failed', result.error);
      Loader.setButtonLoading(btn, false, 'Send Reset Link');
    }
  },

  togglePassword(inputId) {
    const input = document.getElementById(inputId);
    if (!input) return;
    input.type = input.type === 'password' ? 'text' : 'password';
  }
};
