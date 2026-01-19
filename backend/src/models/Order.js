const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    required: [true, 'Order number is required'],
    unique: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  items: [{
    itemType: {
      type: String,
      enum: ['food', 'deal'],
      default: 'food'
    },
    foodItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FoodItem',
      required: function() {
        return this.itemType === 'food';
      }
    },
    deal: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Deal',
      required: function() {
        return this.itemType === 'deal';
      }
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1']
    },
    // New options structure
    selectedSize: {
      name: String,
      price: Number
    },
    selectedFlavor: {
      name: String
    },
    selectedRadio: mongoose.Schema.Types.Mixed,
    selectedAddons: [{
      name: String,
      price: Number
    }],
    selectedDrinks: mongoose.Schema.Types.Mixed,
    instructions: String,
    // Legacy options format
    selectedOptions: [{
      groupName: String,
      optionName: String,
      price: Number,
      quantity: { type: Number, default: 1 }
    }],
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative']
    },
    subtotal: {
      type: Number,
      required: [true, 'Subtotal is required'],
      min: [0, 'Subtotal cannot be negative']
    }
  }],
  deliveryFee: {
    type: Number,
    default: 0,
    min: [0, 'Delivery fee cannot be negative']
  },
  totalAmount: {
    type: Number,
    required: [true, 'Total amount is required'],
    min: [0, 'Total amount cannot be negative']
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'preparing', 'out-for-delivery', 'delivered', 'cancelled'],
    default: 'pending'
  },
  statusHistory: [{
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'preparing', 'out-for-delivery', 'delivered', 'cancelled'],
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    note: String
  }],
  paymentMethod: {
    type: String,
    enum: ['cod', 'card', 'online'],
    required: [true, 'Payment method is required']
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  payment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Payment'
  },
  deliveryAddress: {
    street: {
      type: String,
      required: [true, 'Street address is required'],
      trim: true
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true
    },
    zipCode: {
      type: String,
      required: [true, 'ZIP code is required'],
      trim: true
    }
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot be more than 500 characters']
  },
  estimatedDeliveryTime: {
    type: Date
  },
  deliveredAt: {
    type: Date
  },
  cancelledAt: {
    type: Date
  },
  cancellationReason: {
    type: String,
    trim: true
  },
  // Soft delete
  isDeleted: {
    type: Boolean,
    default: false,
    index: true
  },
  deletedAt: {
    type: Date,
    default: null
  },
  deletedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  }
}, {
  timestamps: true
});

// Indexes for performance
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ user: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ paymentStatus: 1 });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ 'deliveryAddress.city': 1 });

// Generate order number before saving
orderSchema.pre('save', function(next) {
  if (!this.orderNumber) {
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substr(2, 5).toUpperCase();
    this.orderNumber = `FF${timestamp.slice(-6)}${random}`;
  }
  next();
});

// Calculate estimated delivery time
orderSchema.pre('save', function(next) {
  if (this.isModified('status')) {
    switch (this.status) {
      case 'confirmed':
        this.estimatedDeliveryTime = new Date(Date.now() + 30 * 60000); // 30 minutes
        break;
      case 'preparing':
        this.estimatedDeliveryTime = new Date(Date.now() + 20 * 60000); // 20 minutes
        break;
      case 'out-for-delivery':
        this.estimatedDeliveryTime = new Date(Date.now() + 10 * 60000); // 10 minutes
        break;
      case 'delivered':
        this.deliveredAt = new Date();
        break;
      case 'cancelled':
        this.cancelledAt = new Date();
        break;
    }
  }
  next();
});

// Virtual for order timeline
orderSchema.virtual('timeline').get(function() {
  const timeline = [];
  
  timeline.push({
    status: 'ordered',
    timestamp: this.createdAt,
    description: 'Order placed'
  });

  if (this.status !== 'pending') {
    timeline.push({
      status: 'confirmed',
      timestamp: this.updatedAt,
      description: 'Order confirmed'
    });
  }

  if (['preparing', 'out-for-delivery', 'delivered'].includes(this.status)) {
    timeline.push({
      status: 'preparing',
      timestamp: this.updatedAt,
      description: 'Preparing your order'
    });
  }

  if (['out-for-delivery', 'delivered'].includes(this.status)) {
    timeline.push({
      status: 'out-for-delivery',
      timestamp: this.updatedAt,
      description: 'Out for delivery'
    });
  }

  if (this.status === 'delivered') {
    timeline.push({
      status: 'delivered',
      timestamp: this.deliveredAt,
      description: 'Order delivered'
    });
  }

  return timeline;
});

module.exports = mongoose.model('Order', orderSchema);