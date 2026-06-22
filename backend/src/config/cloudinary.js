const cloudinary = require('cloudinary').v2;

const PLACEHOLDER_SECRETS = [
  'REPLACE_WITH_NEW_SECRET',
  'your-api-secret',
  'your_api_secret',
  'changeme',
];

const isCloudinaryConfigured = () => {
  if (process.env.CLOUDINARY_URL) {
    return !PLACEHOLDER_SECRETS.some((p) => process.env.CLOUDINARY_URL.includes(p));
  }

  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    return false;
  }

  return !PLACEHOLDER_SECRETS.includes(CLOUDINARY_API_SECRET);
};

if (isCloudinaryConfigured()) {
  if (process.env.CLOUDINARY_URL) {
    // SDK reads CLOUDINARY_URL from the environment automatically.
    cloudinary.config({ secure: true });
  } else {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
  }
}

module.exports = {
  cloudinary,
  isCloudinaryConfigured,
};
