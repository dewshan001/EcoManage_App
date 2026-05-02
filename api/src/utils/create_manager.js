const dns = require('node:dns');
dns.setServers(['1.1.1.1', '8.8.8.8']);
dns.setDefaultResultOrder('ipv4first');

const connectDB = require('../config/db');
const User = require('../models/User');
const dotenv = require('dotenv');

dotenv.config();

const createManager = async () => {
  try {
    await connectDB();
    
    const email = 'manager@eco.com';
    const userExists = await User.findOne({ email });

    if (userExists) {
      console.log('Manager user already exists');
    } else {
      await User.create({
        name: 'Eco Manager',
        email: email,
        password: 'password123',
        role: 'manager',
        address: 'Eco HQ, Colombo'
      });
      console.log('Manager user created successfully');
      console.log('Email: manager@eco.com');
      console.log('Password: password123');
    }
    
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

createManager();
