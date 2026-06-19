/**
 * CloudVault — Share Service
 * Handles file sharing, link generation, and clipboard operations.
 */

const ShareService = {
  /**
   * Generate a shareable URL for a file
   */
  getShareUrl(shareId) {
    const baseUrl = window.location.origin;
    return `${baseUrl}/#/shared/${shareId}`;
  },

  /**
   * Toggle file public/private visibility
   */
  async toggleVisibility(fileId, isPublic) {
    const result = await DbService.updateFileMetadata(fileId, { isPublic });
    return result;
  },

  /**
   * Copy text to clipboard
   */
  async copyToClipboard(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        // Fallback for non-secure contexts
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Failed to copy to clipboard.' };
    }
  },

  /**
   * Generate a new share ID and update the file
   */
  async regenerateShareId(fileId) {
    const newShareId = StorageService._generateShareId();
    const result = await DbService.updateFileMetadata(fileId, { shareId: newShareId });
    if (result.success) {
      return { success: true, shareId: newShareId };
    }
    return result;
  }
};
