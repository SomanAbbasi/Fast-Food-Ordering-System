require('dotenv').config();
const { cloudinary, isCloudinaryConfigured } = require('../src/config/cloudinary');

async function main() {
  if (!isCloudinaryConfigured()) {
    console.error(
      'Cloudinary is not configured.\n' +
        'Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET in backend/.env\n' +
        'or set CLOUDINARY_URL=cloudinary://API_KEY:API_SECRET@CLOUD_NAME'
    );
    process.exit(1);
  }

  const result = await cloudinary.api.ping();
  console.log('Cloudinary OK:', result);
}

main().catch((err) => {
  console.error('Cloudinary test failed:', err?.message || err);
  if (String(err?.message || '').includes('Invalid Signature')) {
    console.error(
      '\nThis usually means CLOUDINARY_API_SECRET is wrong.\n' +
        'Go to Cloudinary Dashboard → Settings → API Keys → copy the API Secret again.\n' +
        'If you rotated the secret, update backend/.env and Vercel backend env vars.'
    );
  }
  process.exit(1);
});
