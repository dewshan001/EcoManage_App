const dns = require('node:dns');
dns.setServers(['1.1.1.1', '8.8.8.8']);
dns.setDefaultResultOrder('ipv4first');

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');

dotenv.config();

const connectDB = require('../config/db');

const createRegularUser = async () => {
  try {
    await connectDB();

    console.log('Connected to MongoDB...');

    const email = 'user@ecomanage.com';
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      console.log('User already exists!');
      // Update role to user just in case
      existingUser.role = 'user';
      await existingUser.save();
      console.log('User role updated to user.');
      process.exit();
    }

    await User.create({
      name: 'Regular User',
      email: email,
      password: 'user123',
      role: 'user',
    });

    console.log('Regular User Account Created Successfully!');
    console.log('Email: user@ecomanage.com');
    console.log('Password: user123');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

createRegularUser();
