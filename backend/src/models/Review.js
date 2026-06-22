const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  foodItem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FoodItem',
    required: true
  },
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: 1,
    max: 5
  },
  reviewText: {
    type: String,
    required: [true, 'Review text is required'],
    trim: true,
    maxlength: 500
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  adminReply: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Prevent duplicate reviews for the same item in the same order
reviewSchema.index({ user: 1, foodItem: 1, order: 1 }, { unique: true });

// Static method to calculate average rating
reviewSchema.statics.calcAverageRating = async function(foodItemId) {
  const stats = await this.aggregate([
    {
      $match: { foodItem: foodItemId, status: 'approved' }
    },
    {
      $group: {
        _id: '$foodItem',
        nRating: { $sum: 1 },
        avgRating: { $avg: '$rating' }
      }
    }
  ]);

  try {
    if (stats.length > 0) {
      await mongoose.model('FoodItem').findByIdAndUpdate(foodItemId, {
        rating: Math.round(stats[0].avgRating * 10) / 10, // Round to 1 decimal
        reviewsCount: stats[0].nRating
      });
    } else {
      await mongoose.model('FoodItem').findByIdAndUpdate(foodItemId, {
        rating: 0,
        reviewsCount: 0
      });
    }
  } catch (error) {
    console.error('Error updating ratings:', error);
  }
};

// Call calcAverageRating after save
reviewSchema.post('save', function() {
  // this.constructor points to the model
  this.constructor.calcAverageRating(this.foodItem);
});

// Call calcAverageRating before remove/delete
// Note: findOneAndDelete triggers this middleware if configured, but for simple remove:
reviewSchema.post(/^findOneAnd/, async function(doc) {
  if (doc) {
    await doc.constructor.calcAverageRating(doc.foodItem);
  }
});

module.exports = mongoose.model('Review', reviewSchema);
