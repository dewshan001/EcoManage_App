// ====================================================
// CRITICAL: Set DNS servers FIRST before any imports
// that might trigger DNS resolution (e.g. mongoose)
// ====================================================
const dns = require('node:dns');
dns.setServers(['1.1.1.1', '8.8.8.8']);
dns.setDefaultResultOrder('ipv4first');
console.log('DNS servers set to:', dns.getServers());

// ====================================================
// Rest of the app
// ====================================================
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');

// Load environment variables
dotenv.config();

const connectDB = require('./src/config/db');

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Basic Route
app.get('/', (req, res) => {
    res.send('EcoManage API is running...');
});

// Routes
app.use('/api/auth', require('./src/routes/authRoutes'));
app.use('/api/workers', require('./src/routes/workerRoutes'));
app.use('/api/users', require('./src/routes/userRoutes'));
app.use('/api/vehicles', require('./src/routes/vehicleRoutes'));
app.use('/api/billing', require('./src/routes/billingRoutes'));
app.use('/api/pickups', require('./src/routes/pickupRoutes'));
app.use('/api/managers', require('./src/routes/managerRoutes'));
app.use('/api/tasks', require('./src/routes/taskRoutes'));

// Error Handling Middleware
app.use((err, req, res, next) => {
    console.error('Unhandled Error:', err);
    res.status(err.status || 500).json({
        message: err.message || 'An internal server error occurred',
        error: process.env.NODE_ENV === 'development' ? err : {}
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
