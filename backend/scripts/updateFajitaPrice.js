const mongoose = require('mongoose');
const FoodItem = require('../src/models/FoodItem');
require('dotenv').config();

const updateFajitaPrice = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/fast-food-db');
    console.log('✅ Connected to MongoDB');

    // Find Fajita Pizza - using partial name match to be safe
    const fajita = await FoodItem.findOne({ name: { $regex: /Fajita/i } });
    
    if (fajita) {
        console.log(`Found item: ${fajita.name}`);
        console.log(`Current price: ${fajita.price}, basePrice: ${fajita.basePrice}`);
        
        // Update to 1550
        fajita.basePrice = 1550;
        fajita.price = 1550;
        await fajita.save();
        console.log('✅ Updated price to 1550');
    } else {
        console.log('❌ Fajita item not found');
    }

    mongoose.connection.close();
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

updateFajitaPrice();
