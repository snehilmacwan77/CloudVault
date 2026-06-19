/**
 * CloudVault — Profile Page
 * User profile information, stats, and settings.
 */

const ProfilePage = {
  render() {
    const user = AuthService.getCurrentUser();
    const initials = DashboardPage._getInitials(user?.displayName || user?.email || 'U');
    const joinDate = user?.metadata?.creationTime
      ? new Date(user.metadata.creationTime).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
      : 'N/A';

    return `
      <div class="dashboard-content profile-container animate-fade-in-up">
        <!-- Profile Header -->
        <div class="card card-elevated profile-header-card">
          <div class="profile-avatar">${initials}</div>
          <div class="profile-info">
            <h2 id="profile-display-name">${user?.displayName || 'User'}</h2>
            <p>${user?.email || ''}</p>
            <p class="text-xs text-muted" style="margin-top:4px">Joined ${joinDate}</p>
          </div>
        </div>

        <!-- Stats -->
        <div class="profile-stats-grid">
          <div class="card profile-stat">
            <div class="profile-stat-value text-cyan" id="profile-stat-files">—</div>
            <div class="profile-stat-label">Total Files</div>
          </div>
          <div class="card profile-stat">
            <div class="profile-stat-value text-violet" id="profile-stat-size">—</div>
            <div class="profile-stat-label">Storage Used</div>
          </div>
          <div class="card profile-stat">
            <div class="profile-stat-value text-emerald" id="profile-stat-shared">—</div>
            <div class="profile-stat-label">Shared Files</div>
          </div>
        </div>

        <!-- Update Display Name -->
        <div class="card profile-form">
          <h3>Update Profile</h3>
          <form onsubmit="ProfilePage.updateName(event)">
            <div class="input-group">
              <label for="profile-name-input">Display Name</label>
              <input type="text" class="input" id="profile-name-input" value="${user?.displayName || ''}" placeholder="Your name">
            </div>
            <button type="submit" class="btn btn-primary btn-sm" id="update-name-btn" style="margin-top:var(--space-4)">
              Save Changes
            </button>
          </form>
        </div>

        <!-- Change Password -->
        <div class="card profile-form" style="margin-top:var(--space-5)">
          <h3>Change Password</h3>
          <form onsubmit="ProfilePage.changePassword(event)">
            <div class="input-group">
              <label for="profile-current-pw">Current Password</label>
              <input type="password" class="input" id="profile-current-pw" placeholder="Enter current password" required>
            </div>
            <div class="input-group">
              <label for="profile-new-pw">New Password</label>
              <input type="password" class="input" id="profile-new-pw" placeholder="At least 6 characters" required minlength="6">
            </div>
            <div class="input-group">
              <label for="profile-confirm-pw">Confirm New Password</label>
              <input type="password" class="input" id="profile-confirm-pw" placeholder="Repeat new password" required minlength="6">
            </div>
            <button type="submit" class="btn btn-secondary btn-sm" id="change-pw-btn" style="margin-top:var(--space-4)">
              Update Password
            </button>
          </form>
        </div>
      </div>
    `;
  },

  async init() {
    // Load stats
    const stats = DbService.getFileStats(DashboardPage._files);
    const fileStat = document.getElementById('profile-stat-files');
    const sizeStat = document.getElementById('profile-stat-size');
    const sharedStat = document.getElementById('profile-stat-shared');

    if (fileStat) fileStat.textContent = stats.total;
    if (sizeStat) sizeStat.textContent = StorageService.formatFileSize(stats.totalSize);
    if (sharedStat) sharedStat.textContent = DashboardPage._files.filter(f => f.isPublic).length;
  },

  async updateName(event) {
    event.preventDefault();
    const btn = document.getElementById('update-name-btn');
    const input = document.getElementById('profile-name-input');
    const newName = input.value.trim();

    if (!newName) {
      Toast.error('Invalid Name', 'Please enter a display name.');
      return;
    }

    Loader.setButtonLoading(btn, true);
    const result = await AuthService.updateDisplayName(newName);

    if (result.success) {
      Toast.success('Profile Updated', 'Your display name has been updated.');
      const profileName = document.getElementById('profile-display-name');
      if (profileName) profileName.textContent = newName;
    } else {
      Toast.error('Update Failed', result.error);
    }

    Loader.setButtonLoading(btn, false, 'Save Changes');
  },

  async changePassword(event) {
    event.preventDefault();
    const btn = document.getElementById('change-pw-btn');
    const currentPw = document.getElementById('profile-current-pw').value;
    const newPw = document.getElementById('profile-new-pw').value;
    const confirmPw = document.getElementById('profile-confirm-pw').value;

    if (newPw !== confirmPw) {
      Toast.error('Password Mismatch', 'New passwords do not match.');
      return;
    }

    Loader.setButtonLoading(btn, true);
    const result = await AuthService.updatePassword(currentPw, newPw);

    if (result.success) {
      Toast.success('Password Updated', 'Your password has been changed.');
      document.getElementById('profile-current-pw').value = '';
      document.getElementById('profile-new-pw').value = '';
      document.getElementById('profile-confirm-pw').value = '';
    } else {
      Toast.error('Update Failed', result.error);
    }

    Loader.setButtonLoading(btn, false, 'Update Password');
  }
};
