/**
 * CloudVault — Shared File Page
 * Public view for shared files (no auth required).
 */

const SharedPage = {
  _fileData: null,

  render(shareId) {
    return `
      <div class="shared-container">
        <div class="auth-bg-orbs">
          <div class="orb orb-1"></div>
          <div class="orb orb-2"></div>
          <div class="orb orb-3"></div>
        </div>
        <div class="card card-elevated shared-card animate-fade-in-up" id="shared-card-content">
          <div class="loading-spinner" style="margin:var(--space-8) auto"></div>
          <p class="text-sm text-muted">Loading shared file...</p>
        </div>
      </div>
    `;
  },

  async init(shareId) {
    const container = document.getElementById('shared-card-content');
    if (!container) return;

    const result = await DbService.getPublicFile(shareId);

    if (!result.success || !result.file) {
      container.innerHTML = `
        <div style="text-align:center">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-muted)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="margin:0 auto var(--space-5);opacity:0.4">
            <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
          </svg>
          <h3 style="margin-bottom:var(--space-2)">File Not Found</h3>
          <p class="text-sm text-muted" style="margin-bottom:var(--space-6)">This file may be private or the link is invalid.</p>
          <a href="#/auth" class="btn btn-secondary">Go to CloudVault</a>
        </div>
      `;
      return;
    }

    this._fileData = result.file;
    const file = result.file;
    const category = StorageService.getFileCategory(file.fileType);
    const icon = FileCard.getFileIcon(file.fileType);
    const size = StorageService.formatFileSize(file.fileSize);
    const date = FileCard.formatDate(file.uploadedAt);
    const typeLabel = StorageService.ALLOWED_TYPES[file.fileType] || 'FILE';

    container.innerHTML = `
      <div style="text-align:center">
        <div class="sidebar-logo" style="justify-content:center;margin-bottom:var(--space-8)">
          <div class="sidebar-logo-icon" style="width:32px;height:32px">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:16px;height:16px;color:white">
              <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>
            </svg>
          </div>
          <span style="font-size:var(--font-size-base);font-weight:var(--font-weight-bold)">CloudVault</span>
        </div>

        <div class="shared-file-icon file-icon ${category}" style="margin:0 auto var(--space-5);width:72px;height:72px;border-radius:var(--radius-xl)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:36px;height:36px">
            ${icon.replace(/<svg[^>]*>/, '').replace(/<\/svg>/, '')}
          </svg>
        </div>

        <h2 class="shared-file-name">${file.displayName}</h2>
        <div class="shared-file-meta">
          <span class="badge badge-cyan">${typeLabel}</span>
          <span>${size}</span>
          <span>·</span>
          <span>${date}</span>
        </div>

        <button class="btn btn-primary btn-lg" id="shared-download-btn" onclick="SharedPage.download()" style="width:100%;margin-top:var(--space-2)">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          Download File
        </button>

        <p class="text-xs text-muted" style="margin-top:var(--space-4)">
          Shared via <a href="#/auth" style="color:var(--color-accent-cyan)">CloudVault</a>
        </p>
      </div>
    `;
  },

  async download() {
    if (!this._fileData) return;

    const btn = document.getElementById('shared-download-btn');
    Loader.setButtonLoading(btn, true);

    const result = await StorageService.getDownloadUrl(this._fileData.s3Key, this._fileData.id);

    if (result.success) {
      const a = document.createElement('a');
      a.href = result.url;
      a.download = this._fileData.fileName;
      a.target = '_blank';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      Toast.success('Download Started', `"${this._fileData.displayName}" is downloading.`);
    } else {
      Toast.error('Download Failed', result.error);
    }

    Loader.setButtonLoading(btn, false, `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
      </svg>
      Download File
    `);
  }
};
