/**
 * CloudVault — Main Application
 * SPA Router, Auth Guard, Page Lifecycle Management
 */

const App = {
  _currentPage: null,
  _initialized: false,

  /**
   * Initialize the application
   */
  init() {
    if (this._initialized) return;
    this._initialized = true;

    // Listen for auth state changes
    AuthService.onAuthChange((user) => {
      Loader.hide();

      if (user) {
        // User is logged in
        const hash = window.location.hash;
        if (!hash || hash === '#/auth' || hash === '#/') {
          this.navigate('#/dashboard');
        } else {
          this._handleRoute();
        }
      } else {
        // User is logged out
        const hash = window.location.hash;
        if (hash.startsWith('#/shared/')) {
          this._handleRoute(); // Allow shared pages without auth
        } else {
          this.navigate('#/auth');
        }
      }
    });

    // Listen for hash changes
    window.addEventListener('hashchange', () => this._handleRoute());

    // Set initial hash if none
    if (!window.location.hash) {
      window.location.hash = '#/auth';
    }

    console.log('⚡ CloudVault initialized');
  },

  /**
   * Navigate to a hash route
   */
  navigate(hash) {
    window.location.hash = hash;
  },

  /**
   * Handle the current route
   */
  _handleRoute() {
    const hash = window.location.hash || '#/auth';
    const app = document.getElementById('app');
    if (!app) return;

    // Destroy previous page
    if (this._currentPage === 'dashboard') {
      DashboardPage.destroy();
    }

    // Parse route
    if (hash.startsWith('#/shared/')) {
      const shareId = hash.replace('#/shared/', '');
      this._renderPage(app, 'shared', shareId);
    } else if (hash === '#/auth') {
      const user = AuthService.getCurrentUser();
      if (user) {
        this.navigate('#/dashboard');
        return;
      }
      this._renderPage(app, 'auth');
    } else if (hash === '#/dashboard') {
      if (!this._guardAuth()) return;
      this._renderPage(app, 'dashboard');
    } else if (hash === '#/profile') {
      if (!this._guardAuth()) return;
      this._renderPage(app, 'profile');
    } else {
      this.navigate('#/dashboard');
    }
  },

  /**
   * Render a page into the app container
   */
  async _renderPage(container, page, params) {
    this._currentPage = page;

    switch (page) {
      case 'auth':
        container.innerHTML = AuthPage.render();
        break;

      case 'dashboard':
        container.innerHTML = DashboardPage.render();
        this._setActiveNav('nav-dashboard');
        document.getElementById('page-title').textContent = 'Dashboard';
        await DashboardPage.init();
        break;

      case 'profile':
        // Render inside the dashboard layout
        container.innerHTML = DashboardPage.render();
        this._setActiveNav('nav-profile');
        document.getElementById('page-title').textContent = 'Profile';
        // Replace dashboard content area with profile content
        const dashContent = document.getElementById('dashboard-content');
        if (dashContent) {
          dashContent.innerHTML = ProfilePage.render();
          await ProfilePage.init();
        }
        // Load files for sidebar stats
        await DashboardPage.loadFiles();
        break;

      case 'shared':
        container.innerHTML = SharedPage.render(params);
        await SharedPage.init(params);
        break;
    }
  },

  /**
   * Auth guard — redirect to auth if not logged in
   */
  _guardAuth() {
    const user = AuthService.getCurrentUser();
    if (!user) {
      this.navigate('#/auth');
      return false;
    }
    return true;
  },

  /**
   * Set active sidebar navigation item
   */
  _setActiveNav(id) {
    document.querySelectorAll('.sidebar-nav-item').forEach(item => {
      item.classList.remove('active');
    });
    const active = document.getElementById(id);
    if (active) active.classList.add('active');
  }
};

// ── Boot the application ──
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
