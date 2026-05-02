const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
  vehicleId: {
    type: String,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  registrationNumber: {
    type: String,
    required: true,
    unique: true,
  },
  type: {
    type: String,
    required: true,
  },
  capacity: {
    type: String,
    required: true,
  },
  fuelType: {
    type: String,
    enum: ['Diesel', 'Electric', 'CNG'],
    default: 'Diesel',
  },
  driver: {
    type: String,
    default: 'Unassigned',
  },
  status: {
    type: String,
    enum: ['Available', 'In Use', 'Maintenance'],
    default: 'Available',
  },
  fuelLevel: {
    type: Number,
    default: 100,
  },
  location: {
    type: String,
    default: 'Base Station',
  },
  condition: {
    type: String,
    default: 'Good',
  },
  nextService: {
    type: String,
    default: '2026-06-01',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Vehicle', vehicleSchema);
