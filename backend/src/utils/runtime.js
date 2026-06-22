const fs = require('fs');
const path = require('path');

const isServerless = () =>
  Boolean(
    process.env.VERCEL ||
      process.env.AWS_LAMBDA_FUNCTION_NAME ||
      process.env.NETLIFY
  );

const getUploadDir = () => {
  if (process.env.UPLOAD_DIR) {
    return path.resolve(process.env.UPLOAD_DIR);
  }
  if (isServerless()) {
    return '/tmp/uploads';
  }
  return path.resolve(path.join(__dirname, '../../uploads'));
};

const ensureDir = (dir) => {
  if (fs.existsSync(dir)) return;
  try {
    fs.mkdirSync(dir, { recursive: true });
  } catch (error) {
    if (!isServerless()) throw error;
  }
};

module.exports = { isServerless, getUploadDir, ensureDir };
