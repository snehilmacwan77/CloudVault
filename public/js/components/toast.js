/**
 * CloudVault — Toast Notification System
 */

const Toast = {
  _counter: 0,

  /**
   * Show a toast notification
   * @param {string} type - 'success' | 'error' | 'info' | 'warning'
   * @param {string} title - Toast title
   * @param {string} message - Toast message
   * @param {number} duration - Auto-dismiss in ms (default 4000)
   */
  show(type, title, message, duration = 4000) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const id = `toast-${++this._counter}`;

    const icons = {
      success: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
      error: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
      info: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
      warning: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`
    };

    const toast = document.createElement('div');
    toast.id = id;
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <div class="toast-icon">${icons[type] || icons.info}</div>
      <div class="toast-content">
        <div class="toast-title">${title}</div>
        ${message ? `<div class="toast-message">${message}</div>` : ''}
      </div>
      <button class="toast-close" onclick="Toast.dismiss('${id}')" aria-label="Close notification">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
      <div class="toast-progress" style="width: 100%"></div>
    `;

    container.appendChild(toast);

    // Animate progress bar
    const progress = toast.querySelector('.toast-progress');
    const startTime = Date.now();
    const updateProgress = () => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 1 - elapsed / duration);
      progress.style.width = `${remaining * 100}%`;
      if (remaining > 0) {
        requestAnimationFrame(updateProgress);
      }
    };
    requestAnimationFrame(updateProgress);

    // Auto dismiss
    const timer = setTimeout(() => this.dismiss(id), duration);
    toast._timer = timer;
  },

  /**
   * Dismiss a toast
   */
  dismiss(id) {
    const toast = document.getElementById(id);
    if (!toast) return;

    if (toast._timer) clearTimeout(toast._timer);

    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  },

  // Convenience methods
  success(title, message) { this.show('success', title, message); },
  error(title, message) { this.show('error', title, message, 6000); },
  info(title, message) { this.show('info', title, message); },
  warning(title, message) { this.show('warning', title, message, 5000); }
};
