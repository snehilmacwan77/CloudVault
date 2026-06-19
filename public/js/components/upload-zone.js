/**
 * CloudVault — Upload Zone Component
 * Drag-and-drop file upload with progress tracking.
 */

const UploadZone = {
  /**
   * Render the upload modal content
   */
  render() {
    return `
      <div class="upload-zone" id="upload-drop-zone">
        <div class="upload-zone-icon">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="17 8 12 3 7 8"/>
            <line x1="12" y1="3" x2="12" y2="15"/>
          </svg>
        </div>
        <h3>Drag & drop files here</h3>
        <p>or click to browse your device</p>
        <div class="file-types">
          <span class="badge badge-rose">PDF</span>
          <span class="badge badge-cyan">DOC</span>
          <span class="badge badge-emerald">Images</span>
          <span class="badge badge-amber">ZIP</span>
        </div>
        <p class="text-xs text-muted" style="margin-top:var(--space-3)">Maximum file size: 50 MB</p>
        <input type="file" id="upload-file-input" multiple accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.zip">
      </div>
      <div class="upload-list" id="upload-list"></div>
    `;
  },

  /**
   * Initialize drag & drop and file input event listeners
   */
  init() {
    const dropZone = document.getElementById('upload-drop-zone');
    const fileInput = document.getElementById('upload-file-input');
    if (!dropZone || !fileInput) return;

    // Click to browse
    dropZone.addEventListener('click', () => fileInput.click());

    // File input change
    fileInput.addEventListener('change', (e) => {
      if (e.target.files.length > 0) {
        this.handleFiles(Array.from(e.target.files));
        fileInput.value = ''; // Reset
      }
    });

    // Drag & Drop events
    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.classList.add('drag-over');
    });

    dropZone.addEventListener('dragleave', (e) => {
      e.preventDefault();
      dropZone.classList.remove('drag-over');
    });

    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('drag-over');
      if (e.dataTransfer.files.length > 0) {
        this.handleFiles(Array.from(e.dataTransfer.files));
      }
    });
  },

  /**
   * Handle selected files — validate and upload each
   */
  async handleFiles(files) {
    const uploadList = document.getElementById('upload-list');

    for (const file of files) {
      // Validate first
      const validation = StorageService.validateFile(file);
      if (!validation.valid) {
        Toast.error('Invalid File', validation.error);
        continue;
      }

      // Create upload item UI
      const itemId = `upload-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
      const itemHTML = `
        <div class="upload-item" id="${itemId}">
          <div class="file-icon ${StorageService.getFileCategory(file.type)}">
            ${FileCard.getFileIcon(file.type)}
          </div>
          <div class="upload-item-info">
            <div class="upload-item-name">${file.name}</div>
            <div class="upload-item-progress">
              <div class="progress-bar">
                <div class="progress-bar-fill" id="${itemId}-progress" style="width: 0%"></div>
              </div>
              <span class="upload-item-percent" id="${itemId}-percent">0%</span>
            </div>
            <div class="upload-item-status text-xs text-muted" id="${itemId}-status">Preparing upload...</div>
          </div>
          <button class="upload-item-cancel" id="${itemId}-cancel" title="Cancel upload">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      `;
      uploadList.insertAdjacentHTML('beforeend', itemHTML);

      // Cancel button
      document.getElementById(`${itemId}-cancel`).addEventListener('click', () => {
        StorageService.cancelUpload();
        this._updateItemStatus(itemId, 'Cancelled', 'var(--color-accent-rose)');
      });

      // Start upload
      try {
        this._updateItemStatus(itemId, 'Uploading...');

        const result = await StorageService.uploadFile(file, (percent) => {
          const progressBar = document.getElementById(`${itemId}-progress`);
          const percentText = document.getElementById(`${itemId}-percent`);
          if (progressBar) progressBar.style.width = `${percent}%`;
          if (percentText) percentText.textContent = `${percent}%`;
        });

        if (result.success) {
          this._updateItemStatus(itemId, 'Upload complete!', 'var(--color-accent-emerald)');
          const percentText = document.getElementById(`${itemId}-percent`);
          if (percentText) {
            percentText.textContent = '✓';
            percentText.style.color = 'var(--color-accent-emerald)';
          }
          Toast.success('Upload Complete', `"${file.name}" uploaded successfully.`);
          
          // Refresh dashboard if on that page
          if (typeof DashboardPage !== 'undefined' && DashboardPage._isActive) {
            DashboardPage.loadFiles();
          }
        } else {
          this._updateItemStatus(itemId, result.error, 'var(--color-accent-rose)');
          Toast.error('Upload Failed', result.error);
        }
      } catch (error) {
        this._updateItemStatus(itemId, error.message, 'var(--color-accent-rose)');
        Toast.error('Upload Failed', error.message);
      }
    }
  },

  /**
   * Update upload item status text and color
   */
  _updateItemStatus(itemId, text, color) {
    const status = document.getElementById(`${itemId}-status`);
    if (status) {
      status.textContent = text;
      if (color) status.style.color = color;
    }
  },

  /**
   * Open upload modal
   */
  openModal() {
    Modal.show({
      title: 'Upload Files',
      body: this.render(),
      className: 'upload-modal',
      actions: [
        { label: 'Close', class: 'btn-secondary', onClick: () => Modal.close() }
      ]
    });
    // Initialize after modal is in DOM
    setTimeout(() => this.init(), 50);
  }
};
