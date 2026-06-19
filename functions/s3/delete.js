/**
 * CloudVault — S3 Delete Handler
 * Deletes files from S3 bucket.
 */

const { DeleteObjectCommand } = require("@aws-sdk/client-s3");
const { s3Client, BUCKET_NAME } = require("./s3-client");

/**
 * Delete a file from S3
 * @param {object} data - { s3Key }
 * @param {object} context - Firebase callable context
 */
async function handleDeleteFile(data, context) {
  // 1. Verify authentication
  if (!context.auth) {
    throw new Error("Authentication required.");
  }

  const { s3Key } = data;

  if (!s3Key) {
    throw new Error("S3 key is required.");
  }

  // 2. Verify the S3 key belongs to the authenticated user
  // S3 keys are formatted as: uploads/{userId}/{timestamp}_{filename}
  if (!s3Key.startsWith(`uploads/${context.auth.uid}/`)) {
    throw new Error("You do not have permission to delete this file.");
  }

  // 3. Delete from S3
  const command = new DeleteObjectCommand({
    Bucket: BUCKET_NAME,
    Key: s3Key,
  });

  await s3Client.send(command);

  return { success: true };
}

module.exports = { handleDeleteFile };
