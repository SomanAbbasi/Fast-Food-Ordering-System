const mongoose = require('mongoose');

const foodItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Food item name is required'],
    trim: true,
    maxlength: [100, 'Name cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Category is required']
  },
  images: [{
    type: String,
    trim: true
  }],
  isAvailable: {
    type: Boolean,
    default: true
  },
  isDeal: {
    type: Boolean,
    default: false
  },
  isVegetarian: {
    type: Boolean,
    default: false
  },
  isSpicy: {
    type: Boolean,
    default: false
  },
  isNewArrival: {
    type: Boolean,
    default: false
  },
  preparationTime: {
    type: Number,
    default: 15,
    min: [5, 'Preparation time must be at least 5 minutes'],
    max: [60, 'Preparation time cannot exceed 60 minutes']
  },
  optionGroups: [{
    name: { 
      type: String, 
      required: true 
    },
    type: { 
      type: String, 
      enum: ['single', 'multiple', 'quantity'], 
      required: true 
    },
    required: { 
      type: Boolean, 
      default: false 
    },
    minSelect: { 
      type: Number, 
      default: 0 
    },
    maxSelect: { 
      type: Number 
    },
    options: [{
      name: { 
        type: String, 
        required: true 
      },
      price: { 
        type: Number, 
        required: true, 
        default: 0 
      },
      isDefault: { 
        type: Boolean, 
        default: false 
      },
      maxQty: { 
        type: Number 
      }
    }]
  }],
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  reviewCount: {
    type: Number,
    default: 0,
    min: 0
  },
  ingredients: [{
    type: String,
    trim: true
  }],
  allergens: [{
    type: String,
    trim: true
  }],
  nutritionalInfo: {
    calories: { type: Number, default: 0 },
    protein: { type: Number, default: 0 },
    carbs: { type: Number, default: 0 },
    fat: { type: Number, default: 0 }
  }
}, {
  timestamps: true
});

// Indexes for performance
foodItemSchema.index({ name: 1 });
foodItemSchema.index({ category: 1 });
foodItemSchema.index({ isAvailable: 1 });
foodItemSchema.index({ price: 1 });
foodItemSchema.index({ rating: -1 });
foodItemSchema.index({ createdAt: -1 });

// Virtual for average rating calculation
foodItemSchema.virtual('averageRating').get(function() {
  if (this.reviewCount === 0) return 0;
  return this.rating;
});

module.exports = mongoose.model('FoodItem', foodItemSchema);