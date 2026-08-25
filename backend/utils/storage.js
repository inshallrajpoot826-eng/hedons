const fs = require('fs');
const path = require('path');

// Storage abstraction. If R2/S3 credentials are present in the environment, images are
// uploaded to that bucket and a public URL is returned. Otherwise this falls back to
// local disk under backend/uploads - which is fine for local development, but will NOT
// persist across redeploys on most free hosting tiers (Render's free disk is ephemeral).
// This is called out explicitly rather than silently losing images in production.
const isCloudConfigured = () =>
  !!(process.env.STORAGE_ENDPOINT && process.env.STORAGE_BUCKET && process.env.STORAGE_ACCESS_KEY_ID && process.env.STORAGE_SECRET_ACCESS_KEY);

let s3Client = null;
const getClient = () => {
  if (!s3Client) {
    const { S3Client } = require('@aws-sdk/client-s3');
    s3Client = new S3Client({
      region: process.env.STORAGE_REGION || 'auto',
      endpoint: process.env.STORAGE_ENDPOINT,
      credentials: {
        accessKeyId: process.env.STORAGE_ACCESS_KEY_ID,
        secretAccessKey: process.env.STORAGE_SECRET_ACCESS_KEY,
      },
    });
  }
  return s3Client;
};

// Persists a single already-buffered file (from multer memoryStorage) and returns its public URL.
const saveFile = async (file) => {
  const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;

  if (isCloudConfigured()) {
    const { PutObjectCommand } = require('@aws-sdk/client-s3');
    await getClient().send(
      new PutObjectCommand({
        Bucket: process.env.STORAGE_BUCKET,
        Key: filename,
        Body: file.buffer,
        ContentType: file.mimetype,
        ACL: 'public-read',
      })
    );
    return `${process.env.STORAGE_PUBLIC_URL.replace(/\/$/, '')}/${filename}`;
  }

  // Local disk fallback (development only - see note above).
  const uploadDir = path.join(__dirname, '..', 'uploads');
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
  fs.writeFileSync(path.join(uploadDir, filename), file.buffer);
  return `/uploads/${filename}`;
};

module.exports = { saveFile, isCloudConfigured };
