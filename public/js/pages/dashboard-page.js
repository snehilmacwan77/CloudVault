/**
 * CloudVault — Dashboard Page
 * Main file management view with grid/list, search, filter, and stats.
 */

const DashboardPage = {
  _files: [],
  _filteredFiles: [],
  _currentFilter: 'all',
  _currentSort: 'date',
  _viewMode: 'grid', // 'grid' | 'list'
  _searchQuery: '',
  _isActive: false,

  render() {
    const user = AuthService.getCurrentUser();
    const initials = this._getInitials(user?.displayName || user?.email || 'U');

    return `
      <div class="app-layout">
        <!-- Sidebar -->
        <aside class="sidebar" id="sidebar">
          <div class="sidebar-header">
            <div class="sidebar-logo">
              <div class="sidebar-logo-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>
                </svg>
              </div>
              <span class="sidebar-logo-text">CloudVault</span>
            </div>
          </div>

          <nav class="sidebar-nav">
            <div class="sidebar-nav-label">Menu</div>
            <a class="sidebar-nav-item active" id="nav-dashboard" onclick="App.navigate('#/dashboard')">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
              Dashboard
            </a>
            <a class="sidebar-nav-item" id="nav-upload" onclick="UploadZone.openModal()">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              Upload Files
            </a>
            <a class="sidebar-nav-item" id="nav-profile" onclick="App.navigate('#/profile')">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              Profile
            </a>

            <div class="sidebar-nav-label" style="margin-top:var(--space-4)">File Types</div>
            <a class="sidebar-nav-item" onclick="DashboardPage.setFilter('pdf')">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              PDFs
              <span class="nav-badge" id="count-pdf">0</span>
            </a>
            <a class="sidebar-nav-item" onclick="DashboardPage.setFilter('image')">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              Images
              <span class="nav-badge" id="count-image">0</span>
            </a>
            <a class="sidebar-nav-item" onclick="DashboardPage.setFilter('doc')">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
              Documents
              <span class="nav-badge" id="count-doc">0</span>
            </a>
            <a class="sidebar-nav-item" onclick="DashboardPage.setFilter('zip')">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8v13H3V8"/><path d="M1 3h22v5H1z"/><path d="M10 12h4"/></svg>
              Archives
              <span class="nav-badge" id="count-zip">0</span>
            </a>
          </nav>

          <div class="sidebar-footer">
            <div class="sidebar-storage">
              <div class="sidebar-storage-label">
                <span>Storage Used</span>
                <span id="storage-used-text">—</span>
              </div>
              <div class="progress-bar">
                <div class="progress-bar-fill" id="storage-progress" style="width:0%"></div>
              </div>
            </div>
            <a class="sidebar-nav-item" onclick="DashboardPage.handleLogout()" style="margin-top:var(--space-2)">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
              Sign Out
            </a>
          </div>
        </aside>

        <!-- Main Content -->
        <main class="main-content">
          <!-- Top Header -->
          <header class="top-header">
            <div class="header-left">
              <button class="mobile-menu-btn btn-icon" id="mobile-menu-btn" onclick="DashboardPage.toggleSidebar()">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
              </button>
              <h1 class="page-title" id="page-title">Dashboard</h1>
            </div>
            <div class="header-search" id="header-search-container">
              <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input type="text" class="input" id="header-search" placeholder="Search files..." oninput="DashboardPage.handleSearch(this.value)">
              <span class="search-shortcut">⌘K</span>
            </div>
            <div class="header-right">
              <button class="btn btn-primary btn-sm" id="upload-btn" onclick="UploadZone.openModal()">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                Upload
              </button>
              <div class="dropdown">
                <div class="header-user" onclick="DashboardPage.toggleUserMenu()">
                  <div class="header-avatar">${initials}</div>
                  <div class="header-user-info">
                    <span class="header-user-name">${user?.displayName || 'User'}</span>
                    <span class="header-user-email">${user?.email || ''}</span>
                  </div>
                </div>
                <div class="dropdown-menu" id="user-menu">
                  <button class="dropdown-item" onclick="App.navigate('#/profile')">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    Profile
                  </button>
                  <div class="dropdown-divider"></div>
                  <button class="dropdown-item danger" onclick="DashboardPage.handleLogout()">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                    Sign Out
                  </button>
                </div>
              </div>
            </div>
          </header>

          <!-- Dashboard Content -->
          <div class="dashboard-content" id="dashboard-content">
            ${this._renderDashboardView()}
          </div>
        </main>
      </div>
    `;
  },

  _renderDashboardView() {
    return `
      <!-- Stats Row -->
      <div class="stats-row" id="stats-row">
        <div class="stat-card">
          <div class="stat-card-header">
            <div class="stat-card-icon cyan">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>
            </div>
          </div>
          <div class="stat-card-value" id="stat-total">—</div>
          <div class="stat-card-label">Total Files</div>
        </div>
        <div class="stat-card">
          <div class="stat-card-header">
            <div class="stat-card-icon violet">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            </div>
          </div>
          <div class="stat-card-value" id="stat-size">—</div>
          <div class="stat-card-label">Storage Used</div>
        </div>
        <div class="stat-card">
          <div class="stat-card-header">
            <div class="stat-card-icon emerald">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
            </div>
          </div>
          <div class="stat-card-value" id="stat-shared">—</div>
          <div class="stat-card-label">Shared Files</div>
        </div>
        <div class="stat-card">
          <div class="stat-card-header">
            <div class="stat-card-icon amber">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
            </div>
          </div>
          <div class="stat-card-value" id="stat-images">—</div>
          <div class="stat-card-label">Images</div>
        </div>
      </div>

      <!-- Toolbar -->
      <div class="toolbar">
        <div class="toolbar-left">
          <div class="filter-tabs" id="filter-tabs">
            <button class="filter-tab active" data-filter="all" onclick="DashboardPage.setFilter('all')">All Files</button>
            <button class="filter-tab" data-filter="pdf" onclick="DashboardPage.setFilter('pdf')">PDF</button>
            <button class="filter-tab" data-filter="doc" onclick="DashboardPage.setFilter('doc')">Docs</button>
            <button class="filter-tab" data-filter="image" onclick="DashboardPage.setFilter('image')">Images</button>
            <button class="filter-tab" data-filter="zip" onclick="DashboardPage.setFilter('zip')">Archives</button>
          </div>
        </div>
        <div class="toolbar-right">
          <select class="input" id="sort-select" style="width:auto;padding:0.4rem 0.7rem;font-size:var(--font-size-xs);border-radius:var(--radius-md)" onchange="DashboardPage.setSort(this.value)">
            <option value="date">Newest First</option>
            <option value="name">Name A–Z</option>
            <option value="size">Largest First</option>
          </select>
          <div class="view-toggle">
            <button class="view-toggle-btn active" id="view-grid" onclick="DashboardPage.setView('grid')" title="Grid view">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
            </button>
            <button class="view-toggle-btn" id="view-list" onclick="DashboardPage.setView('list')" title="List view">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
            </button>
          </div>
        </div>
      </div>

      <!-- File Grid/List -->
      <div id="file-container" class="file-grid">
        ${Loader.skeletonCards(6)}
      </div>
    `;
  },

  async init() {
    this._isActive = true;
    await this.loadFiles();

    // Keyboard shortcut: Ctrl/Cmd + K to focus search
    document.addEventListener('keydown', this._keyHandler);

    // Sidebar overlay click
    const overlay = document.getElementById('sidebar-overlay');
    if (overlay) {
      overlay.addEventListener('click', () => this.toggleSidebar(false));
    }
  },

  destroy() {
    this._isActive = false;
    document.removeEventListener('keydown', this._keyHandler);
  },

  _keyHandler(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      const search = document.getElementById('header-search');
      if (search) search.focus();
    }
  },

  async loadFiles() {
    const result = await DbService.getUserFiles();
    this._files = result.files || [];
    this._applyFilters();
    this._updateStats();
  },

  _applyFilters() {
    let files = [...this._files];
    files = DbService.filterByType(files, this._currentFilter);
    files = DbService.filterFiles(files, this._searchQuery);
    files = DbService.sortFiles(files, this._currentSort);
    this._filteredFiles = files;
    this._renderFiles();
  },

  _renderFiles() {
    const container = document.getElementById('file-container');
    if (!container) return;

    if (this._filteredFiles.length === 0) {
      container.className = '';
      container.innerHTML = `
        <div class="empty-state">
          <svg class="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>
          </svg>
          <h3>${this._searchQuery ? 'No files found' : 'No files yet'}</h3>
          <p>${this._searchQuery ? 'Try a different search term.' : 'Upload your first file to get started!'}</p>
          ${!this._searchQuery ? '<button class="btn btn-primary" style="margin-top:var(--space-5)" onclick="UploadZone.openModal()"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> Upload Files</button>' : ''}
        </div>
      `;
      return;
    }

    if (this._viewMode === 'grid') {
      container.className = 'file-grid';
      container.innerHTML = this._filteredFiles.map((f, i) => FileCard.renderCard(f, i)).join('');
    } else {
      container.className = 'file-list';
      container.innerHTML = this._filteredFiles.map(f => FileCard.renderListItem(f)).join('');
    }
  },

  _updateStats() {
    const stats = DbService.getFileStats(this._files);

    const statTotal = document.getElementById('stat-total');
    const statSize = document.getElementById('stat-size');
    const statShared = document.getElementById('stat-shared');
    const statImages = document.getElementById('stat-images');

    if (statTotal) statTotal.textContent = stats.total;
    if (statSize) statSize.textContent = StorageService.formatFileSize(stats.totalSize);
    if (statShared) statShared.textContent = this._files.filter(f => f.isPublic).length;
    if (statImages) statImages.textContent = stats.image;

    // Update sidebar counts
    const countPdf = document.getElementById('count-pdf');
    const countImage = document.getElementById('count-image');
    const countDoc = document.getElementById('count-doc');
    const countZip = document.getElementById('count-zip');
    if (countPdf) countPdf.textContent = stats.pdf;
    if (countImage) countImage.textContent = stats.image;
    if (countDoc) countDoc.textContent = stats.doc;
    if (countZip) countZip.textContent = stats.zip;

    // Update storage progress (rough: 50MB "free" tier visual)
    const storageText = document.getElementById('storage-used-text');
    const storageProgress = document.getElementById('storage-progress');
    if (storageText) storageText.textContent = `${StorageService.formatFileSize(stats.totalSize)}`;
    if (storageProgress) {
      const pct = Math.min(100, (stats.totalSize / (500 * 1024 * 1024)) * 100);
      storageProgress.style.width = `${pct}%`;
    }
  },

  // ── Filter, Sort, Search, View ──

  setFilter(filter) {
    this._currentFilter = filter;
    document.querySelectorAll('.filter-tab').forEach(tab => {
      tab.classList.toggle('active', tab.dataset.filter === filter);
    });
    this._applyFilters();
  },

  setSort(sort) {
    this._currentSort = sort;
    this._applyFilters();
  },

  setView(mode) {
    this._viewMode = mode;
    document.getElementById('view-grid').classList.toggle('active', mode === 'grid');
    document.getElementById('view-list').classList.toggle('active', mode === 'list');
    this._renderFiles();
  },

  handleSearch(query) {
    this._searchQuery = query;
    this._applyFilters();
  },

  // ── UI Helpers ──

  toggleSidebar(forceState) {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    const isOpen = forceState !== undefined ? forceState : !sidebar.classList.contains('open');

    sidebar.classList.toggle('open', isOpen);
    overlay.classList.toggle('active', isOpen);
  },

  toggleUserMenu() {
    const menu = document.getElementById('user-menu');
    menu.classList.toggle('active');
    const close = (e) => {
      if (!menu.parentElement.contains(e.target)) {
        menu.classList.remove('active');
        document.removeEventListener('click', close);
      }
    };
    setTimeout(() => document.addEventListener('click', close), 0);
  },

  async handleLogout() {
    const result = await AuthService.signOut();
    if (result.success) {
      Toast.info('Signed Out', 'You have been signed out.');
    }
  },

  _getFileById(fileId) {
    return this._files.find(f => f.id === fileId);
  },

  _getInitials(name) {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  }
};
