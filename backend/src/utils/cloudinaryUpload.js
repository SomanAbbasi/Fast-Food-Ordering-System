const fs = require('fs');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

const safeUnlink = async (filePath) => {
  if (!filePath) return;
  try {
    await fs.promises.unlink(filePath);
  } catch (_) {
    // ignore
  }
};

const uploadImageFile = async (filePath, { folder } = {}) => {
  if (!isCloudinaryConfigured()) {
    return null;
  }

  const result = await cloudinary.uploader.upload(filePath, {
    resource_type: 'image',
    folder: folder || process.env.CLOUDINARY_FOLDER || 'fast-food'
  });

  return result.secure_url;
};

module.exports = {
  uploadImageFile,
  safeUnlink,
  isCloudinaryConfigured
};
