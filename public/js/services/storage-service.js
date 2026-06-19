/**
 * CloudVault — Storage Service
 * Handles S3 file operations via Firebase Cloud Functions (presigned URLs).
 */

const StorageService = {
  MAX_FILE_SIZE: 50 * 1024 * 1024, // 50 MB

  ALLOWED_TYPES: {
    'application/pdf': 'PDF',
    'application/msword': 'DOC',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'DOCX',
    'image/png': 'PNG',
    'image/jpeg': 'JPEG',
    'image/jpg': 'JPG',
    'application/zip': 'ZIP',
    'application/x-zip-compressed': 'ZIP'
  },

  /**
   * Validate file before upload
   */
  validateFile(file) {
    if (!file) return { valid: false, error: 'No file selected.' };

    if (!this.ALLOWED_TYPES[file.type]) {
      return { valid: false, error: `File type "${file.type || 'unknown'}" is not supported. Allowed: PDF, DOC, DOCX, PNG, JPG, JPEG, ZIP.` };
    }

    if (file.size > this.MAX_FILE_SIZE) {
      const maxMB = (this.MAX_FILE_SIZE / (1024 * 1024)).toFixed(0);
      const fileMB = (file.size / (1024 * 1024)).toFixed(1);
      return { valid: false, error: `File is too large (${fileMB} MB). Maximum allowed size is ${maxMB} MB.` };
    }

    return { valid: true };
  },

  /**
   * Internal method to initialize and return the AWS S3 client
   */
  _getS3() {
    if (!this._s3) {
      AWS.config.update({
        accessKeyId: awsConfig.accessKeyId,
        secretAccessKey: awsConfig.secretAccessKey,
        region: awsConfig.region
      });
      this._s3 = new AWS.S3();
    }
    return this._s3;
  },

  /**
   * Cancel current upload
   */
  cancelUpload() {
    if (this._currentUpload && typeof this._currentUpload.abort === 'function') {
      this._currentUpload.abort();
      this._currentUpload = null;
    }
  },

  /**
   * Generate a temporary download URL client-side
   */
  async getDownloadUrl(s3Key, fileId) {
    try {
      const s3 = this._getS3();
      const params = {
        Bucket: awsConfig.bucketName,
        Key: s3Key,
        Expires: 900 // 15 minutes
      };
      const url = s3.getSignedUrl('getObject', params);
      return { success: true, url: url };
    } catch (error) {
      console.error('Error generating direct download URL:', error);
      return { success: false, error: error.message || 'Failed to get download URL.' };
    }
  },

  /**
   * Delete file from S3 directly
   */
  async deleteFromS3(s3Key) {
    try {
      const s3 = this._getS3();
      const params = {
        Bucket: awsConfig.bucketName,
        Key: s3Key
      };
      await s3.deleteObject(params).promise();
      return { success: true };
    } catch (error) {
      console.error('Error deleting from direct S3:', error);
      return { success: false, error: error.message || 'Failed to delete file.' };
    }
  },

  /**
   * Full upload flow: validate → upload to S3 directly → save metadata
   */
  async uploadFile(file, onProgress) {
    // 1. Validate
    const validation = this.validateFile(file);
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    // 2. Get active user and generate S3 Key
    const user = AuthService.getCurrentUser();
    if (!user) {
      return { success: false, error: 'User must be authenticated.' };
    }
    const timestamp = Date.now();
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const s3Key = `uploads/${user.uid}/${timestamp}_${sanitizedName}`;

    // 3. Upload directly to S3 with progress tracking
    try {
      const s3 = this._getS3();
      const params = {
        Bucket: awsConfig.bucketName,
        Key: s3Key,
        Body: file,
        ContentType: file.type
      };

      const upload = s3.upload(params);
      this._currentUpload = upload;

      upload.on('httpUploadProgress', (event) => {
        if (event.lengthComputable && onProgress) {
          const percent = Math.round((event.loaded / event.total) * 100);
          onProgress(percent, event.loaded, event.total);
        }
      });

      await upload.promise();
      this._currentUpload = null;
    } catch (error) {
      this._currentUpload = null;
      console.error('S3 upload error:', error);
      return { success: false, error: error.message || 'Direct S3 upload failed.' };
    }

    // 4. Save metadata to Firestore
    const metadata = {
      fileName: file.name,
      originalName: file.name,
      displayName: file.name.replace(/\.[^/.]+$/, ''), // Remove extension for display
      fileType: file.type,
      fileSize: file.size,
      s3Key: s3Key,
      isPublic: false,
      shareId: this._generateShareId()
    };

    const saveResult = await DbService.saveFileMetadata(metadata);
    if (!saveResult.success) {
      return { success: false, error: saveResult.error };
    }

    return { success: true, fileId: saveResult.fileId, metadata };
  },

  /**
   * Generate a random share ID
   */
  _generateShareId() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  },

  /**
   * Format file size for display
   */
  formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return parseFloat((bytes / Math.pow(1024, i)).toFixed(1)) + ' ' + sizes[i];
  },

  /**
   * Get file type category for icon display
   */
  getFileCategory(mimeType) {
    if (mimeType === 'application/pdf') return 'pdf';
    if (mimeType.includes('word') || mimeType.includes('document')) return 'doc';
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType.includes('zip')) return 'zip';
    return 'default';
  }
};
