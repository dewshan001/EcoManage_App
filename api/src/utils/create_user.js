const dns = require('node:dns');
dns.setServers(['1.1.1.1', '8.8.8.8']);
dns.setDefaultResultOrder('ipv4first');

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');

dotenv.config();

const connectDB = require('../config/db');

const createAccount = async () => {
  try {
    await connectDB();

    console.log('Connected to MongoDB...');

    const email = 'pasidu@ecomanage.com';
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      console.log('User already exists!');
      process.exit();
    }

    await User.create({
      name: 'Pasidu',
      email: email,
      password: 'password123',
      role: 'admin',
    });

    console.log('User Account Created Successfully!');
    console.log('Email: pasidu@ecomanage.com');
    console.log('Password: password123');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

createAccount();
