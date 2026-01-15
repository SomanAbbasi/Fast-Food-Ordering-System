const mongoose = require('mongoose');
const FoodItem = require('../src/models/FoodItem');
require('dotenv').config();

const updatePrices = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/fast-food-db');
    console.log('✅ Connected to MongoDB');

    // Update Burger price to 700
    const burger = await FoodItem.findById('6950580ef5d14a2e20c4d539');
    if (burger) {
        burger.basePrice = 700;
        burger.price = 700;
        await burger.save();
        console.log('✅ Updated Burger price to 700');
    } else {
        console.log('❌ Burger not found');
    }

    mongoose.connection.close();
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

updatePrices();
