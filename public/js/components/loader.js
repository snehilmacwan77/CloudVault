/**
 * CloudVault — Loader Component
 */

const Loader = {
  /**
   * Show the full-page loading overlay
   */
  show(text = 'Loading CloudVault...') {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
      overlay.querySelector('.loading-text').textContent = text;
      overlay.classList.remove('hide');
    }
  },

  /**
   * Hide the full-page loading overlay
   */
  hide() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
      overlay.classList.add('hide');
    }
  },

  /**
   * Render skeleton cards for loading state
   */
  skeletonCards(count = 6) {
    let html = '';
    for (let i = 0; i < count; i++) {
      html += `
        <div class="file-card" style="animation-delay: ${i * 0.05}s">
          <div class="file-card-header">
            <div class="skeleton skeleton-avatar" style="width:48px;height:48px;border-radius:var(--radius-md)"></div>
          </div>
          <div class="file-card-body">
            <div class="skeleton skeleton-text" style="width:70%"></div>
            <div class="skeleton skeleton-text" style="width:40%"></div>
          </div>
          <div class="file-card-footer" style="border:none;padding-top:var(--space-3)">
            <div class="skeleton skeleton-text" style="width:30%;margin:0"></div>
          </div>
        </div>
      `;
    }
    return html;
  },

  /**
   * Create an inline spinner element
   */
  spinner(size = 16) {
    return `<span class="btn-spinner" style="width:${size}px;height:${size}px"></span>`;
  },

  /**
   * Set button loading state
   */
  setButtonLoading(button, loading, originalText) {
    if (loading) {
      button.dataset.originalText = button.innerHTML;
      button.innerHTML = `${this.spinner()} Loading...`;
      button.disabled = true;
    } else {
      button.innerHTML = originalText || button.dataset.originalText || 'Submit';
      button.disabled = false;
    }
  }
};
