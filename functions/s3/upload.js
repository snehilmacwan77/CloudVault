/**
 * CloudVault — S3 Upload Handler
 * Generates presigned PUT URLs for direct client-to-S3 uploads.
 */

const { PutObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const { s3Client, BUCKET_NAME } = require("./s3-client");

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB

const ALLOWED_CONTENT_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/png",
  "image/jpeg",
  "image/jpg",
  "application/zip",
  "application/x-zip-compressed",
];

/**
 * Generate a presigned upload URL
 * @param {object} data - { fileName, contentType, fileSize }
 * @param {object} context - Firebase callable context (contains auth)
 */
async function handleGetUploadUrl(data, context) {
  // 1. Verify authentication
  if (!context.auth) {
    throw new Error("Authentication required. Please sign in.");
  }

  const { fileName, contentType, fileSize } = data;

  // 2. Validate inputs
  if (!fileName || !contentType) {
    throw new Error("File name and content type are required.");
  }

  if (!ALLOWED_CONTENT_TYPES.includes(contentType)) {
    throw new Error(`File type "${contentType}" is not supported.`);
  }

  if (fileSize && fileSize > MAX_FILE_SIZE) {
    throw new Error(`File exceeds maximum size of ${MAX_FILE_SIZE / (1024 * 1024)} MB.`);
  }

  // 3. Generate unique S3 key with user isolation
  const timestamp = Date.now();
  const sanitizedName = fileName.replace(/[^a-zA-Z0-9.\-_]/g, "_");
  const s3Key = `uploads/${context.auth.uid}/${timestamp}_${sanitizedName}`;

  // 4. Create PutObject command
  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: s3Key,
    ContentType: contentType,
  });

  // 5. Generate presigned URL (valid for 5 minutes)
  const url = await getSignedUrl(s3Client, command, { expiresIn: 300 });

  return { url, s3Key };
}

module.exports = { handleGetUploadUrl };
