const dns = require('node:dns');
dns.setServers(['1.1.1.1', '8.8.8.8']);
dns.setDefaultResultOrder('ipv4first');

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');

dotenv.config();

const connectDB = require('../config/db');

const updateRole = async () => {
  try {
    await connectDB();

    const email = 'pasidu@ecomanage.com';
    const user = await User.findOne({ email });

    if (!user) {
      console.log('User not found!');
      process.exit();
    }

    user.role = 'user';
    await user.save();

    console.log('User role updated to "user" successfully!');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

updateRole();
