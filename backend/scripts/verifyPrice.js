const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const FoodItemSchema = new mongoose.Schema({
  name: String,
  category: String,
  basePrice: Number,
  price: Number,
  description: String,
  image: String,
  isAvailable: Boolean,
  options: Object,
  createdAt: Date
}, { strict: false });

const FoodItem = mongoose.model('FoodItem', FoodItemSchema);

const verifyPrice = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const item = await FoodItem.findOne({ 
        $or: [
            { name: { $regex: /fajita/i } },
            { name: { $regex: /pizza/i } }
        ]
    });
    
    if (item) {
        console.log('Found Item:', item.name);
        console.log('Price:', item.price);
        console.log('BasePrice:', item.basePrice);
    } else {
        console.log('Item not found');
    }

    await mongoose.disconnect();
  } catch (error) {
    console.error('Error:', error);
  }
};

verifyPrice();