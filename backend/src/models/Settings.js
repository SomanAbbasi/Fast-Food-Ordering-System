const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  siteName: {
    type: String,
    default: 'Fast Food Restaurant',
    trim: true
  },
  contactEmail: {
    type: String,
    default: 'admin@fastfood.com',
    trim: true,
    lowercase: true
  },
  enableNotifications: {
    type: Boolean,
    default: true
  },
  maintenanceMode: {
    type: Boolean,
    default: false
  },
  theme: {
    type: String,
    enum: ['light', 'dark', 'system'],
    default: 'system'
  },
  currency: {
    type: String,
    default: 'USD'
  },
  deliveryFee: {
    type: Number,
    default: 5.00
  },
  minOrderValue: {
    type: Number,
    default: 10.00
  },
  profilePicture: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Ensure only one settings document exists
settingsSchema.statics.getSettings = async function() {
  const settings = await this.findOne();
  if (settings) return settings;
  return await this.create({});
};

module.exports = mongoose.model('Settings', settingsSchema);
