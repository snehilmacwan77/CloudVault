/**
 * CloudVault — S3 Download Handler
 * Generates presigned GET URLs for file downloads.
 */

const { GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const { s3Client, BUCKET_NAME } = require("./s3-client");
const admin = require("firebase-admin");

/**
 * Generate a presigned download URL
 * @param {object} data - { s3Key, fileId }
 * @param {object} context - Firebase callable context
 */
async function handleGetDownloadUrl(data, context) {
  const { s3Key, fileId } = data;

  if (!s3Key) {
    throw new Error("S3 key is required.");
  }

  // Check if the file is public or if the user is the owner
  if (fileId) {
    const fileDoc = await admin.firestore().collection("files").doc(fileId).get();
    
    if (!fileDoc.exists) {
      throw new Error("File not found.");
    }

    const fileData = fileDoc.data();

    // If file is not public, require authentication and ownership
    if (!fileData.isPublic) {
      if (!context.auth) {
        throw new Error("Authentication required for private files.");
      }
      if (fileData.userId !== context.auth.uid) {
        throw new Error("You do not have permission to download this file.");
      }
    }
  } else {
    // No fileId provided, require auth
    if (!context.auth) {
      throw new Error("Authentication required.");
    }
  }

  // Generate presigned GET URL (valid for 1 hour)
  const command = new GetObjectCommand({
    Bucket: BUCKET_NAME,
    Key: s3Key,
  });

  const url = await getSignedUrl(s3Client, command, { expiresIn: 3600 });

  return { url };
}

module.exports = { handleGetDownloadUrl };
