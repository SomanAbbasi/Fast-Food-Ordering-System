const mongoose = require('mongoose');

const foodItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
  basePrice: {
    type: Number,
    required: true,
    min: 0
  },
  prepTime: {
    type: Number,
    required: true,
    min: 0
  },
  description: {
    type: String,
    trim: true
  },
  image: {
    type: String,
    trim: true
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  reviewsCount: {
    type: Number,
    default: 0
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  featuredTitle: {
    type: String,
    trim: true
  },
  featuredSubtitle: {
    type: String,
    trim: true
  },
  featuredAccent: {
    type: String,
    trim: true
  },
  featuredOrder: {
    type: Number,
    default: 0
  },
  options: {
    sizes: [{
      name: { type: String, required: true },
      price: { type: Number, required: true },
      _id: false
    }],
    radioGroups: [{
      name: { type: String, required: true },
      choices: [{
        name: { type: String, required: true },
        price: { type: Number, default: 0 },
        _id: false
      }],
      _id: false
    }],
    addons: [{
      name: { type: String, required: true },
      price: { type: Number, required: true },
      _id: false
    }],
    flavors: [{
      name: { type: String, required: true },
      _id: false
    }],
    drinks: [{
      name: { type: String, required: true },
      price: { type: Number, required: true },
      _id: false
    }]
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

module.exports = mongoose.model('FoodItem', foodItemSchema);