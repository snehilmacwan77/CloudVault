/**
 * CloudVault — File Card Component
 * Renders file cards for grid and list views.
 */

const FileCard = {
  /**
   * Get SVG icon for a file type
   */
  getFileIcon(mimeType) {
    const category = StorageService.getFileCategory(mimeType);
    const icons = {
      pdf: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>`,
      doc: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
      image: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
      zip: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8v13H3V8"/><path d="M1 3h22v5H1z"/><path d="M10 12h4"/></svg>`,
      default: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>`
    };
    return icons[category] || icons.default;
  },

  /**
   * Format date for display
   */
  formatDate(timestamp) {
    if (!timestamp) return 'Just now';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  },

  /**
   * Render a file card (grid view)
   */
  renderCard(file, index = 0) {
    const category = StorageService.getFileCategory(file.fileType);
    const icon = this.getFileIcon(file.fileType);
    const size = StorageService.formatFileSize(file.fileSize);
    const date = this.formatDate(file.uploadedAt);
    const typeLabel = StorageService.ALLOWED_TYPES[file.fileType] || 'FILE';

    return `
      <div class="file-card card-glow" data-file-id="${file.id}" style="animation-delay:${index * 0.05}s">
        <div class="file-card-header">
          <div class="file-icon ${category}">${icon}</div>
          <div class="dropdown">
            <button class="file-card-menu btn-icon" onclick="FileCard.toggleMenu(event, '${file.id}')">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>
              </svg>
            </button>
            <div class="dropdown-menu" id="menu-${file.id}">
              <button class="dropdown-item" onclick="FileCard.download('${file.id}')">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                Download
              </button>
              <button class="dropdown-item" onclick="FileCard.rename('${file.id}')">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                Rename
              </button>
              <button class="dropdown-item" onclick="FileCard.share('${file.id}')">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
                Share
              </button>
              <div class="dropdown-divider"></div>
              <button class="dropdown-item danger" onclick="FileCard.delete('${file.id}')">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                Delete
              </button>
            </div>
          </div>
        </div>
        <div class="file-card-body">
          <div class="file-card-name" title="${file.displayName}">${file.displayName}</div>
          <div class="file-card-meta">
            <span>${typeLabel}</span>
            <span class="dot"></span>
            <span>${size}</span>
          </div>
        </div>
        <div class="file-card-footer">
          <span class="text-xs text-muted">${date}</span>
          <div style="display:flex;align-items:center;gap:var(--space-2)">
            ${file.isPublic ? '<span class="badge badge-emerald">Public</span>' : '<span class="badge badge-violet">Private</span>'}
          </div>
        </div>
      </div>
    `;
  },

  /**
   * Render a file list item (list view)
   */
  renderListItem(file) {
    const category = StorageService.getFileCategory(file.fileType);
    const icon = this.getFileIcon(file.fileType);
    const size = StorageService.formatFileSize(file.fileSize);
    const date = this.formatDate(file.uploadedAt);
    const typeLabel = StorageService.ALLOWED_TYPES[file.fileType] || 'FILE';

    return `
      <div class="file-list-item" data-file-id="${file.id}">
        <div class="file-icon ${category}">${icon}</div>
        <div class="file-list-item-info">
          <div class="file-list-item-name">${file.displayName}</div>
          <div class="file-list-item-meta">${typeLabel} · ${size} · ${date}</div>
        </div>
        ${file.isPublic ? '<span class="badge badge-emerald">Public</span>' : '<span class="badge badge-violet">Private</span>'}
        <div class="file-list-item-actions">
          <button class="btn-icon tooltip" data-tooltip="Download" onclick="FileCard.download('${file.id}')">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          </button>
          <button class="btn-icon tooltip" data-tooltip="Share" onclick="FileCard.share('${file.id}')">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
          </button>
          <button class="btn-icon tooltip" data-tooltip="Rename" onclick="FileCard.rename('${file.id}')">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="btn-icon tooltip danger" data-tooltip="Delete" onclick="FileCard.delete('${file.id}')">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </div>
    `;
  },

  // ── Action Handlers ──

  toggleMenu(event, fileId) {
    event.stopPropagation();
    // Close all other menus
    document.querySelectorAll('.dropdown-menu.active').forEach(m => m.classList.remove('active'));
    const menu = document.getElementById(`menu-${fileId}`);
    if (menu) menu.classList.toggle('active');

    // Close menu on outside click
    const closeMenu = (e) => {
      if (!menu.contains(e.target)) {
        menu.classList.remove('active');
        document.removeEventListener('click', closeMenu);
      }
    };
    setTimeout(() => document.addEventListener('click', closeMenu), 0);
  },

  async download(fileId) {
    this._closeMenus();
    const file = DashboardPage._getFileById(fileId);
    if (!file) return;

    Toast.info('Preparing Download', 'Generating download link...');

    const result = await StorageService.getDownloadUrl(file.s3Key, file.id);
    if (result.success) {
      // Trigger download
      const a = document.createElement('a');
      a.href = result.url;
      a.download = file.fileName;
      a.target = '_blank';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      Toast.success('Download Started', `"${file.displayName}" is downloading.`);
    } else {
      Toast.error('Download Failed', result.error);
    }
  },

  rename(fileId) {
    this._closeMenus();
    const file = DashboardPage._getFileById(fileId);
    if (!file) return;

    Modal.rename(file.displayName, async (newName) => {
      const result = await DbService.updateFileMetadata(fileId, { displayName: newName });
      if (result.success) {
        Toast.success('Renamed', `File renamed to "${newName}".`);
        DashboardPage.loadFiles();
      } else {
        Toast.error('Rename Failed', result.error);
      }
    });
  },

  share(fileId) {
    this._closeMenus();
    const file = DashboardPage._getFileById(fileId);
    if (!file) return;
    Modal.share(file);
  },

  delete(fileId) {
    this._closeMenus();
    const file = DashboardPage._getFileById(fileId);
    if (!file) return;

    Modal.confirm(
      'Delete File',
      `Are you sure you want to delete "<strong>${file.displayName}</strong>"? This action cannot be undone.`,
      async () => {
        // Delete from S3
        const s3Result = await StorageService.deleteFromS3(file.s3Key);
        if (!s3Result.success) {
          Toast.error('Delete Failed', s3Result.error);
          return;
        }

        // Delete metadata
        const dbResult = await DbService.deleteFileMetadata(fileId, file.fileSize);
        if (dbResult.success) {
          Toast.success('Deleted', `"${file.displayName}" has been deleted.`);
          DashboardPage.loadFiles();
        } else {
          Toast.error('Delete Failed', dbResult.error);
        }
      }
    );
  },

  _closeMenus() {
    document.querySelectorAll('.dropdown-menu.active').forEach(m => m.classList.remove('active'));
  }
};
