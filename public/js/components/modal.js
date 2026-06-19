/**
 * CloudVault — Modal Component
 */

const Modal = {
  _activeModal: null,

  /**
   * Show a modal dialog
   * @param {object} options
   * @param {string} options.title - Modal title
   * @param {string} options.body - Modal body HTML
   * @param {Array} options.actions - Array of { label, class, onClick }
   * @param {string} options.className - Extra class for the modal
   * @param {function} options.onClose - Callback when closed
   */
  show(options) {
    this.close(); // Close any existing modal

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'modal-overlay';
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) this.close();
    });

    const actionsHTML = (options.actions || []).map(action =>
      `<button class="btn ${action.class || 'btn-secondary'}" id="modal-action-${action.label.toLowerCase().replace(/\s+/g, '-')}">${action.label}</button>`
    ).join('');

    overlay.innerHTML = `
      <div class="modal ${options.className || ''}">
        <div class="modal-header">
          <h3 class="modal-title">${options.title || ''}</h3>
          <button class="modal-close" id="modal-close-btn" aria-label="Close modal">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div class="modal-body">${options.body || ''}</div>
        ${actionsHTML ? `<div class="modal-footer">${actionsHTML}</div>` : ''}
      </div>
    `;

    document.body.appendChild(overlay);
    this._activeModal = overlay;
    this._onClose = options.onClose;

    // Bind close button
    overlay.querySelector('#modal-close-btn').addEventListener('click', () => this.close());

    // Bind action buttons
    (options.actions || []).forEach(action => {
      const btnId = `modal-action-${action.label.toLowerCase().replace(/\s+/g, '-')}`;
      const btn = overlay.querySelector(`#${btnId}`);
      if (btn && action.onClick) {
        btn.addEventListener('click', () => action.onClick(btn));
      }
    });

    // Escape key to close
    this._escHandler = (e) => {
      if (e.key === 'Escape') this.close();
    };
    document.addEventListener('keydown', this._escHandler);
  },

  /**
   * Close the active modal
   */
  close() {
    if (this._activeModal) {
      this._activeModal.remove();
      this._activeModal = null;
    }
    if (this._escHandler) {
      document.removeEventListener('keydown', this._escHandler);
      this._escHandler = null;
    }
    if (this._onClose) {
      this._onClose();
      this._onClose = null;
    }
  },

  /**
   * Confirm dialog shortcut
   */
  confirm(title, message, onConfirm) {
    this.show({
      title,
      body: `<p style="color:var(--color-text-secondary)">${message}</p>`,
      actions: [
        { label: 'Cancel', class: 'btn-secondary', onClick: () => this.close() },
        { label: 'Confirm', class: 'btn-danger', onClick: async (btn) => {
          Loader.setButtonLoading(btn, true);
          await onConfirm();
          this.close();
        }}
      ]
    });
  },

  /**
   * Rename file dialog
   */
  rename(currentName, onRename) {
    this.show({
      title: 'Rename File',
      body: `
        <div class="input-group">
          <label for="rename-input">Display Name</label>
          <input type="text" class="input" id="rename-input" value="${currentName}" autofocus>
        </div>
      `,
      actions: [
        { label: 'Cancel', class: 'btn-secondary', onClick: () => this.close() },
        { label: 'Save', class: 'btn-primary', onClick: async (btn) => {
          const input = document.getElementById('rename-input');
          const newName = input.value.trim();
          if (!newName) {
            input.classList.add('input-error');
            return;
          }
          Loader.setButtonLoading(btn, true);
          await onRename(newName);
          this.close();
        }}
      ]
    });

    // Focus and select input text
    setTimeout(() => {
      const input = document.getElementById('rename-input');
      if (input) { input.focus(); input.select(); }
    }, 100);
  },

  /**
   * Share dialog
   */
  share(file) {
    const shareUrl = ShareService.getShareUrl(file.shareId);
    const isPublic = file.isPublic;

    this.show({
      title: 'Share File',
      body: `
        <div>
          <div style="display:flex;align-items:center;gap:var(--space-4);margin-bottom:var(--space-5)">
            <div class="file-icon ${StorageService.getFileCategory(file.fileType)}" style="width:42px;height:42px">
              ${FileCard.getFileIcon(file.fileType)}
            </div>
            <div>
              <div style="font-weight:var(--font-weight-semibold);margin-bottom:2px">${file.displayName}</div>
              <div class="text-xs text-muted">${StorageService.formatFileSize(file.fileSize)}</div>
            </div>
          </div>

          <div class="divider"></div>

          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--space-4)">
            <div>
              <div style="font-size:var(--font-size-sm);font-weight:var(--font-weight-semibold)">Public Access</div>
              <div class="text-xs text-muted">Anyone with the link can download</div>
            </div>
            <label class="toggle">
              <input type="checkbox" id="share-visibility-toggle" ${isPublic ? 'checked' : ''}>
            </label>
          </div>

          <div id="share-link-section" style="display:${isPublic ? 'block' : 'none'}">
            <label style="font-size:var(--font-size-sm);font-weight:var(--font-weight-medium);color:var(--color-text-secondary);display:block;margin-bottom:var(--space-2)">Share Link</label>
            <div class="share-link-container">
              <input type="text" class="share-link-input" id="share-link-input" value="${shareUrl}" readonly>
              <button class="btn btn-primary btn-sm" id="copy-link-btn">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                Copy
              </button>
            </div>
          </div>
        </div>
      `,
      actions: [
        { label: 'Done', class: 'btn-secondary', onClick: () => this.close() }
      ]
    });

    // Bind toggle
    const toggle = document.getElementById('share-visibility-toggle');
    const linkSection = document.getElementById('share-link-section');

    toggle.addEventListener('change', async () => {
      const newVisibility = toggle.checked;
      await ShareService.toggleVisibility(file.id, newVisibility);
      file.isPublic = newVisibility;
      linkSection.style.display = newVisibility ? 'block' : 'none';
      Toast.show(newVisibility ? 'success' : 'info',
        newVisibility ? 'File is now public' : 'File is now private',
        newVisibility ? 'Anyone with the link can access this file.' : 'Only you can access this file.'
      );
    });

    // Bind copy
    const copyBtn = document.getElementById('copy-link-btn');
    copyBtn.addEventListener('click', async () => {
      const result = await ShareService.copyToClipboard(shareUrl);
      if (result.success) {
        copyBtn.innerHTML = `
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
          Copied!
        `;
        setTimeout(() => {
          copyBtn.innerHTML = `
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
            Copy
          `;
        }, 2000);
        Toast.success('Copied!', 'Share link copied to clipboard.');
      }
    });
  }
};
