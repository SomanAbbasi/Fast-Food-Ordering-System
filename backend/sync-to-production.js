/**
 * Export and Sync Database
 * Copies ALL data from local MongoDB to MongoDB Atlas (production)
 */

require('dotenv').config();
const mongoose = require('mongoose');

// Source: Local MongoDB
const LOCAL_URI = process.env.MONGODB_URI_LOCAL || 'mongodb://localhost:27017/fastfood';

// Destination: MongoDB Atlas
const PRODUCTION_URI = process.env.MONGODB_URI_PRODUCTION;

if (!PRODUCTION_URI) {
  console.error('❌ MONGODB_URI_PRODUCTION not found in .env');
  process.exit(1);
}

// Define schemas
const categorySchema = new mongoose.Schema({}, { strict: false, timestamps: true });
const foodItemSchema = new mongoose.Schema({}, { strict: false, timestamps: true });
const dealSchema = new mongoose.Schema({}, { strict: false, timestamps: true });
const userSchema = new mongoose.Schema({}, { strict: false, timestamps: true });

async function syncDatabase() {
  let localConn, prodConn;

  try {
    console.log('\n🔌 Step 1: Connecting to LOCAL MongoDB...');
    localConn = await mongoose.createConnection(LOCAL_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ Connected to LOCAL database');

    console.log('\n🔌 Step 2: Connecting to PRODUCTION MongoDB Atlas...');
    prodConn = await mongoose.createConnection(PRODUCTION_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ Connected to PRODUCTION database');

    // Get models from both connections
    const LocalCategory = localConn.model('Category', categorySchema);
    const LocalFoodItem = localConn.model('FoodItem', foodItemSchema);
    const LocalDeal = localConn.model('Deal', dealSchema);
    const LocalUser = localConn.model('User', userSchema);

    const ProdCategory = prodConn.model('Category', categorySchema);
    const ProdFoodItem = prodConn.model('FoodItem', foodItemSchema);
    const ProdDeal = prodConn.model('Deal', dealSchema);
    const ProdUser = prodConn.model('User', userSchema);

    // Sync Categories
    console.log('\n📁 Step 3: Syncing Categories...');
    const localCategories = await LocalCategory.find({}).lean();
    console.log(`   Found ${localCategories.length} categories locally`);
    
    if (localCategories.length > 0) {
      await ProdCategory.deleteMany({});
      await ProdCategory.insertMany(localCategories);
      console.log(`✅ Synced ${localCategories.length} categories to production`);
    }

    // Sync Food Items
    console.log('\n🍔 Step 4: Syncing Food Items...');
    const localFoodItems = await LocalFoodItem.find({}).lean();
    console.log(`   Found ${localFoodItems.length} food items locally`);
    
    if (localFoodItems.length > 0) {
      await ProdFoodItem.deleteMany({});
      await ProdFoodItem.insertMany(localFoodItems);
      console.log(`✅ Synced ${localFoodItems.length} food items to production`);
    }

    // Sync Deals
    console.log('\n💰 Step 5: Syncing Deals...');
    const localDeals = await LocalDeal.find({}).lean();
    console.log(`   Found ${localDeals.length} deals locally`);
    
    if (localDeals.length > 0) {
      await ProdDeal.deleteMany({});
      await ProdDeal.insertMany(localDeals);
      console.log(`✅ Synced ${localDeals.length} deals to production`);
    }

    // Sync Users (optional - be careful with passwords!)
    console.log('\n👤 Step 6: Syncing Users...');
    const localUsers = await LocalUser.find({}).lean();
    console.log(`   Found ${localUsers.length} users locally`);
    
    if (localUsers.length > 0) {
      await ProdUser.deleteMany({});
      await ProdUser.insertMany(localUsers);
      console.log(`✅ Synced ${localUsers.length} users to production`);
    }

    console.log('\n🎉 DATABASE SYNC COMPLETE!');
    console.log('\n📊 Summary:');
    console.log(`   Categories: ${localCategories.length}`);
    console.log(`   Food Items: ${localFoodItems.length}`);
    console.log(`   Deals: ${localDeals.length}`);
    console.log(`   Users: ${localUsers.length}`);
    console.log('\n✅ Your production database now has the SAME data as localhost!\n');

  } catch (error) {
    console.error('\n❌ Error syncing database:', error);
    process.exit(1);
  } finally {
    if (localConn) await localConn.close();
    if (prodConn) await prodConn.close();
    process.exit(0);
  }
}

// Run the sync
console.log('🚀 Starting Database Sync: Local → Production\n');
console.log('⚠️  WARNING: This will REPLACE all production data with local data!');
console.log('─'.repeat(60));

syncDatabase();
