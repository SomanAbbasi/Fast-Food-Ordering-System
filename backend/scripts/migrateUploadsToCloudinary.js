require('dotenv').config();
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');

const { connectDB } = require('../src/config/database');
const { uploadImageFile } = require('../src/utils/cloudinaryUpload');
const { isCloudinaryConfigured } = require('../src/config/cloudinary');

const FoodItem = require('../src/models/FoodItem');
const Category = require('../src/models/Category');
const Deal = require('../src/models/Deal');

const uploadsDir = path.resolve(__dirname, '../uploads');

const isLocalUploadRef = (value) => {
  if (!value) return false;
  const v = String(value);
  return v.startsWith('/uploads/') || /^[a-zA-Z0-9_-]+\.(png|jpe?g|gif|webp|avif)$/i.test(v);
};

const toLocalFilePath = (value) => {
  const v = String(value);
  const filename = v.startsWith('/uploads/') ? v.replace('/uploads/', '') : v;
  return path.join(uploadsDir, filename);
};

async function migrateModel({ name, Model, folder }) {
  const docs = await Model.find({}).select('_id image').lean();
  let migrated = 0;
  let skipped = 0;
  let missing = 0;

  for (const doc of docs) {
    const img = doc?.image;
    if (!isLocalUploadRef(img)) {
      skipped += 1;
      continue;
    }

    const localPath = toLocalFilePath(img);
    if (!fs.existsSync(localPath)) {
      missing += 1;
      continue;
    }

    const url = await uploadImageFile(localPath, { folder });
    if (!url) {
      throw new Error('Cloudinary upload failed (check env vars).');
    }

    await Model.updateOne({ _id: doc._id }, { $set: { image: url } });
    migrated += 1;
  }

  return { name, migrated, skipped, missing, total: docs.length };
}

async function main() {
  if (!isCloudinaryConfigured()) {
    throw new Error(
      'Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET in backend/.env (real secret, not REPLACE_WITH_NEW_SECRET).'
    );
  }

  const { cloudinary } = require('../src/config/cloudinary');
  await cloudinary.api.ping();
  console.log('Cloudinary credentials verified.');

  await connectDB();

  const results = [];
  results.push(await migrateModel({ name: 'FoodItem', Model: FoodItem, folder: 'fast-food/food-items' }));
  results.push(await migrateModel({ name: 'Category', Model: Category, folder: 'fast-food/categories' }));
  results.push(await migrateModel({ name: 'Deal', Model: Deal, folder: 'fast-food/deals' }));

  // eslint-disable-next-line no-console
  console.log(JSON.stringify({ uploadsDir, results }, null, 2));

  await mongoose.disconnect();
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});

