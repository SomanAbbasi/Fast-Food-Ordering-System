// Script to fix food items that are missing basePrice
const mongoose = require('mongoose');
const FoodItem = require('../src/models/FoodItem');
require('dotenv').config();

const fixFoodItemPrices = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/fast-food-db');
    console.log('✅ Connected to MongoDB');

    // Find all food items
    const allFoodItems = await FoodItem.find({});
    console.log(`\n📊 Found ${allFoodItems.length} food items\n`);

    let fixedCount = 0;
    let alreadyGoodCount = 0;

    for (const item of allFoodItems) {
      console.log(`\n🍔 Checking: ${item.name} (ID: ${item._id})`);
      console.log(`   Current basePrice: ${item.basePrice}`);
      console.log(`   Current price: ${item.price}`);
      console.log(`   Current prepTime: ${item.prepTime}`);

      let needsSave = false;

      // Fix prepTime if missing
      if (!item.prepTime || item.prepTime === 0) {
        item.prepTime = 15; // Default 15 minutes
        needsSave = true;
        console.log(`   ✅ Set prepTime to 15 minutes`);
      }

      // Check if basePrice is missing or 0
      if (!item.basePrice || item.basePrice === 0) {
        // Try to get price from price field
        if (item.price && item.price > 0) {
          item.basePrice = item.price;
          needsSave = true;
          fixedCount++;
          console.log(`   ✅ Fixed: Set basePrice to ${item.price}`);
        } else {
          // Set a default price of 299 (you should manually update these)
          item.basePrice = 299;
          needsSave = true;
          fixedCount++;
          console.log(`   ⚠️  Set default basePrice to 299 - PLEASE UPDATE MANUALLY`);
        }
      } else {
        alreadyGoodCount++;
        console.log(`   ✅ Already has valid basePrice`);
      }

      if (needsSave) {
        await item.save();
        console.log(`   💾 Saved changes`);
      }
    }

    console.log(`\n\n📈 Summary:`);
    console.log(`   ✅ Fixed: ${fixedCount} items`);
    console.log(`   ✓ Already OK: ${alreadyGoodCount} items`);
    console.log(`   📊 Total: ${allFoodItems.length} items`);

    console.log('\n\n🔍 Items that might need manual price updates:');
    const itemsWithDefaultPrice = await FoodItem.find({ basePrice: 299 });
    itemsWithDefaultPrice.forEach(item => {
      console.log(`   - ${item.name} (ID: ${item._id}) - basePrice: ${item.basePrice}`);
    });

    mongoose.connection.close();
    console.log('\n✅ Database connection closed');
    console.log('\n🎉 Done! You can now place orders.');
  } catch (error) {
    console.error('❌ Error:', error);
    mongoose.connection.close();
    process.exit(1);
  }
};

fixFoodItemPrices();
