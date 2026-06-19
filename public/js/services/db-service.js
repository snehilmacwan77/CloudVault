/**
 * CloudVault — Database Service
 * Firestore CRUD operations for file metadata.
 */

const DbService = {
  COLLECTION: 'files',

  /**
   * Save file metadata to Firestore
   */
  async saveFileMetadata(fileData) {
    try {
      const user = auth.currentUser;
      if (!user) throw new Error('User not authenticated');

      const docRef = await db.collection(this.COLLECTION).add({
        userId: user.uid,
        fileName: fileData.fileName,
        originalName: fileData.originalName,
        displayName: fileData.displayName,
        fileType: fileData.fileType,
        fileSize: fileData.fileSize,
        s3Key: fileData.s3Key,
        isPublic: fileData.isPublic || false,
        shareId: fileData.shareId,
        uploadedAt: firebase.firestore.FieldValue.serverTimestamp()
      });

      // Update user stats
      await db.collection('users').doc(user.uid).update({
        totalFiles: firebase.firestore.FieldValue.increment(1),
        totalSize: firebase.firestore.FieldValue.increment(fileData.fileSize)
      });

      return { success: true, fileId: docRef.id };
    } catch (error) {
      console.error('Error saving metadata:', error);
      return { success: false, error: error.message };
    }
  },

  /**
   * Get all files for current user, ordered by upload date
   */
  async getUserFiles() {
    try {
      const user = auth.currentUser;
      if (!user) throw new Error('User not authenticated');

      const snapshot = await db.collection(this.COLLECTION)
        .where('userId', '==', user.uid)
        .orderBy('uploadedAt', 'desc')
        .get();

      const files = [];
      snapshot.forEach(doc => {
        files.push({ id: doc.id, ...doc.data() });
      });

      return { success: true, files };
    } catch (error) {
      console.error('Error getting files:', error);
      return { success: false, error: error.message, files: [] };
    }
  },

  /**
   * Update file metadata (rename, toggle visibility, etc.)
   */
  async updateFileMetadata(fileId, updates) {
    try {
      await db.collection(this.COLLECTION).doc(fileId).update(updates);
      return { success: true };
    } catch (error) {
      console.error('Error updating metadata:', error);
      return { success: false, error: error.message };
    }
  },

  /**
   * Delete file metadata from Firestore
   */
  async deleteFileMetadata(fileId, fileSize) {
    try {
      const user = auth.currentUser;
      if (!user) throw new Error('User not authenticated');

      await db.collection(this.COLLECTION).doc(fileId).delete();

      // Update user stats
      await db.collection('users').doc(user.uid).update({
        totalFiles: firebase.firestore.FieldValue.increment(-1),
        totalSize: firebase.firestore.FieldValue.increment(-(fileSize || 0))
      });

      return { success: true };
    } catch (error) {
      console.error('Error deleting metadata:', error);
      return { success: false, error: error.message };
    }
  },

  /**
   * Get a public file by shareId (no auth required)
   */
  async getPublicFile(shareId) {
    try {
      const snapshot = await db.collection(this.COLLECTION)
        .where('shareId', '==', shareId)
        .where('isPublic', '==', true)
        .limit(1)
        .get();

      if (snapshot.empty) {
        return { success: false, error: 'File not found or is private.' };
      }

      const doc = snapshot.docs[0];
      return { success: true, file: { id: doc.id, ...doc.data() } };
    } catch (error) {
      console.error('Error getting public file:', error);
      return { success: false, error: error.message };
    }
  },

  /**
   * Get user profile data
   */
  async getUserProfile() {
    try {
      const user = auth.currentUser;
      if (!user) throw new Error('User not authenticated');

      const doc = await db.collection('users').doc(user.uid).get();
      if (doc.exists) {
        return { success: true, profile: doc.data() };
      }
      return { success: true, profile: { totalFiles: 0, totalSize: 0 } };
    } catch (error) {
      return { success: false, error: error.message, profile: { totalFiles: 0, totalSize: 0 } };
    }
  },

  /**
   * Search files by name (client-side filtering)
   */
  filterFiles(files, query) {
    if (!query) return files;
    const lower = query.toLowerCase();
    return files.filter(f =>
      f.displayName.toLowerCase().includes(lower) ||
      f.fileName.toLowerCase().includes(lower)
    );
  },

  /**
   * Filter files by type category
   */
  filterByType(files, type) {
    if (type === 'all') return files;
    return files.filter(f => StorageService.getFileCategory(f.fileType) === type);
  },

  /**
   * Sort files
   */
  sortFiles(files, sortBy) {
    const sorted = [...files];
    switch (sortBy) {
      case 'name':
        sorted.sort((a, b) => a.displayName.localeCompare(b.displayName));
        break;
      case 'size':
        sorted.sort((a, b) => b.fileSize - a.fileSize);
        break;
      case 'date':
      default:
        sorted.sort((a, b) => {
          const dateA = a.uploadedAt?.toDate?.() || new Date(0);
          const dateB = b.uploadedAt?.toDate?.() || new Date(0);
          return dateB - dateA;
        });
        break;
    }
    return sorted;
  },

  /**
   * Get file type stats from files array
   */
  getFileStats(files) {
    const stats = { pdf: 0, doc: 0, image: 0, zip: 0, total: files.length, totalSize: 0 };
    files.forEach(f => {
      const cat = StorageService.getFileCategory(f.fileType);
      if (stats[cat] !== undefined) stats[cat]++;
      stats.totalSize += f.fileSize || 0;
    });
    return stats;
  }
};
