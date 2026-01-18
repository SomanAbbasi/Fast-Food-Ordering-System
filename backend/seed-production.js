/**
 * Database Seed Script for Production
 * 
 * Run this to populate your MongoDB Atlas database with initial data
 * 
 * Usage:
 * 1. Set MONGODB_URI environment variable to your production database
 * 2. Run: node seed-production.js
 */

require('dotenv').config();
const mongoose = require('mongoose');

// Connect to production database
const MONGODB_URI = process.env.MONGODB_URI_PRODUCTION || process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI not found. Please set it in .env file');
  process.exit(1);
}

console.log('🔌 Connecting to MongoDB Atlas...');

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => {
  console.log('✅ Connected to MongoDB Atlas');
  return seedDatabase();
})
.catch((error) => {
  console.error('❌ MongoDB connection error:', error);
  process.exit(1);
});

// Define schemas (simplified)
const categorySchema = new mongoose.Schema({
  name: String,
  description: String,
  image: String,
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

const foodItemSchema = new mongoose.Schema({
  name: String,
  description: String,
  price: Number,
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  image: String,
  isAvailable: { type: Boolean, default: true },
  isVegetarian: { type: Boolean, default: false },
  isSpicy: { type: Boolean, default: false },
  preparationTime: Number, // in minutes
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 }
}, { timestamps: true });

const Category = mongoose.model('Category', categorySchema);
const FoodItem = mongoose.model('FoodItem', foodItemSchema);

// Sample data
const categories = [
  {
    name: 'Burgers',
    description: 'Juicy burgers with fresh ingredients',
    image: '/uploads/categories/burgers.jpg'
  },
  {
    name: 'Pizza',
    description: 'Wood-fired pizzas with authentic toppings',
    image: '/uploads/categories/pizza.jpg'
  },
  {
    name: 'Sandwiches',
    description: 'Fresh sandwiches made to order',
    image: '/uploads/categories/sandwiches.jpg'
  },
  {
    name: 'Drinks',
    description: 'Refreshing beverages and smoothies',
    image: '/uploads/categories/drinks.jpg'
  },
  {
    name: 'Desserts',
    description: 'Sweet treats to end your meal',
    image: '/uploads/categories/desserts.jpg'
  }
];

// Function to seed database
async function seedDatabase() {
  try {
    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await Category.deleteMany({});
    await FoodItem.deleteMany({});

    // Insert categories
    console.log('📁 Creating categories...');
    const createdCategories = await Category.insertMany(categories);
    console.log(`✅ Created ${createdCategories.length} categories`);

    // Create food items for each category
    const burgerCategory = createdCategories.find(c => c.name === 'Burgers');
    const pizzaCategory = createdCategories.find(c => c.name === 'Pizza');
    const sandwichCategory = createdCategories.find(c => c.name === 'Sandwiches');
    const drinksCategory = createdCategories.find(c => c.name === 'Drinks');
    const dessertsCategory = createdCategories.find(c => c.name === 'Desserts');

    const foodItems = [
      // Burgers
      {
        name: 'Classic Beef Burger',
        description: 'Juicy beef patty with lettuce, tomato, and special sauce',
        price: 8.99,
        category: burgerCategory._id,
        image: '/uploads/food/classic-burger.jpg',
        isAvailable: true,
        preparationTime: 15,
        rating: 4.5,
        reviewCount: 120
      },
      {
        name: 'Cheese Burger',
        description: 'Beef burger with melted cheddar cheese',
        price: 9.99,
        category: burgerCategory._id,
        image: '/uploads/food/cheese-burger.jpg',
        isAvailable: true,
        preparationTime: 15,
        rating: 4.7,
        reviewCount: 98
      },
      {
        name: 'Veggie Burger',
        description: 'Plant-based patty with fresh vegetables',
        price: 8.49,
        category: burgerCategory._id,
        image: '/uploads/food/veggie-burger.jpg',
        isAvailable: true,
        isVegetarian: true,
        preparationTime: 12,
        rating: 4.3,
        reviewCount: 75
      },

      // Pizzas
      {
        name: 'Margherita Pizza',
        description: 'Classic pizza with tomato sauce, mozzarella, and basil',
        price: 12.99,
        category: pizzaCategory._id,
        image: '/uploads/food/margherita.jpg',
        isAvailable: true,
        isVegetarian: true,
        preparationTime: 20,
        rating: 4.8,
        reviewCount: 156
      },
      {
        name: 'Pepperoni Pizza',
        description: 'Loaded with pepperoni and mozzarella cheese',
        price: 14.99,
        category: pizzaCategory._id,
        image: '/uploads/food/pepperoni.jpg',
        isAvailable: true,
        preparationTime: 20,
        rating: 4.9,
        reviewCount: 203
      },
      {
        name: 'Vegetarian Pizza',
        description: 'Fresh vegetables with mozzarella on tomato base',
        price: 13.49,
        category: pizzaCategory._id,
        image: '/uploads/food/veggie-pizza.jpg',
        isAvailable: true,
        isVegetarian: true,
        preparationTime: 20,
        rating: 4.6,
        reviewCount: 89
      },

      // Sandwiches
      {
        name: 'Club Sandwich',
        description: 'Triple-decker with turkey, bacon, lettuce, and tomato',
        price: 7.99,
        category: sandwichCategory._id,
        image: '/uploads/food/club-sandwich.jpg',
        isAvailable: true,
        preparationTime: 10,
        rating: 4.4,
        reviewCount: 67
      },
      {
        name: 'Grilled Chicken Sandwich',
        description: 'Grilled chicken breast with mayo and lettuce',
        price: 8.49,
        category: sandwichCategory._id,
        image: '/uploads/food/chicken-sandwich.jpg',
        isAvailable: true,
        preparationTime: 12,
        rating: 4.5,
        reviewCount: 92
      },

      // Drinks
      {
        name: 'Coca Cola',
        description: 'Classic cola drink',
        price: 2.99,
        category: drinksCategory._id,
        image: '/uploads/food/coke.jpg',
        isAvailable: true,
        isVegetarian: true,
        preparationTime: 1,
        rating: 4.7,
        reviewCount: 234
      },
      {
        name: 'Fresh Orange Juice',
        description: 'Freshly squeezed orange juice',
        price: 4.49,
        category: drinksCategory._id,
        image: '/uploads/food/orange-juice.jpg',
        isAvailable: true,
        isVegetarian: true,
        preparationTime: 3,
        rating: 4.8,
        reviewCount: 145
      },

      // Desserts
      {
        name: 'Chocolate Cake',
        description: 'Rich chocolate cake with chocolate frosting',
        price: 5.99,
        category: dessertsCategory._id,
        image: '/uploads/food/chocolate-cake.jpg',
        isAvailable: true,
        isVegetarian: true,
        preparationTime: 5,
        rating: 4.9,
        reviewCount: 178
      },
      {
        name: 'Ice Cream Sundae',
        description: 'Vanilla ice cream with chocolate sauce and nuts',
        price: 4.99,
        category: dessertsCategory._id,
        image: '/uploads/food/ice-cream.jpg',
        isAvailable: true,
        isVegetarian: true,
        preparationTime: 3,
        rating: 4.7,
        reviewCount: 134
      }
    ];

    console.log('🍔 Creating food items...');
    const createdFoodItems = await FoodItem.insertMany(foodItems);
    console.log(`✅ Created ${createdFoodItems.length} food items`);

    console.log('\n🎉 Database seeded successfully!');
    console.log(`\n📊 Summary:`);
    console.log(`   Categories: ${createdCategories.length}`);
    console.log(`   Food Items: ${createdFoodItems.length}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}
