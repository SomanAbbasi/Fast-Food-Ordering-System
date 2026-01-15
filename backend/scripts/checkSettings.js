const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const Settings = require('../src/models/Settings');

const checkSettings = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const settings = await Settings.findOne();
    if (settings) {
        console.log('Current Settings:', JSON.stringify(settings, null, 2));
    } else {
        console.log('No settings found, creating default...');
        await Settings.create({});
        console.log('Default settings created.');
    }

    await mongoose.disconnect();
  } catch (error) {
    console.error('Error:', error);
  }
};

checkSettings();