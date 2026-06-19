/**
 * CloudVault — Firebase Cloud Functions Entry Point
 * Exports all callable functions for S3 operations.
 */

const { onCall, HttpsError } = require("firebase-functions/v2/https");
const admin = require("firebase-admin");
require("dotenv").config();

// Initialize Firebase Admin
admin.initializeApp();

const { handleGetUploadUrl } = require("./s3/upload");
const { handleGetDownloadUrl } = require("./s3/download");
const { handleDeleteFile } = require("./s3/delete");

/**
 * Wrapper to convert regular errors into HttpsError for proper client handling
 */
function wrapHandler(handler) {
  return onCall(async (request) => {
    try {
      return await handler(request.data, request);
    } catch (error) {
      console.error("Function error:", error);
      throw new HttpsError(
        "internal",
        error.message || "An unexpected error occurred."
      );
    }
  });
}

// ── Export Cloud Functions ──

exports.getUploadUrl = wrapHandler(handleGetUploadUrl);
exports.getDownloadUrl = wrapHandler(handleGetDownloadUrl);
exports.deleteFile = wrapHandler(handleDeleteFile);
