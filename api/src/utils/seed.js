const dns = require('node:dns');
dns.setServers(['1.1.1.1', '8.8.8.8']);
dns.setDefaultResultOrder('ipv4first');

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');

dotenv.config();

const connectDB = require('../config/db');

const seedUsers = [
  {
    name: 'Admin User',
    email: 'admin@ecomanage.com',
    password: 'password123',
    role: 'admin',
  },
  {
    name: 'Guest User',
    email: 'guest@example.com',
    password: 'password123',
    role: 'guest',
  },
];

const importData = async () => {
  try {
    await connectDB();

    console.log('Connected to MongoDB for seeding...');

    // Clear existing users
    await User.deleteMany();

    // Insert new users using create (to trigger pre-save middleware)
    await User.create(seedUsers);

    console.log('Data Imported Successfully!');
    process.exit();
  } catch (error) {
    console.error(`Error with data import: ${error.message}`);
    process.exit(1);
  }
};

importData();
