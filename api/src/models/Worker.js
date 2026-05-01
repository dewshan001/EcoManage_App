const mongoose = require('mongoose');

const workerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  role: {
    type: String,
    enum: ['Collector', 'Driver', 'Supervisor', 'Maintenance'],
    default: 'Collector',
  },
  specialty: {
    type: String,
    default: 'General Waste',
  },
  status: {
    type: String,
    enum: ['Available', 'On Duty', 'On Leave'],
    default: 'Available',
  },
  contact: {
    type: String,
  },
  workerId: {
    type: String,
    unique: true,
  }
}, {
  timestamps: true,
});

// Auto-generate worker ID if not provided
workerSchema.pre('save', function(next) {
  if (!this.workerId) {
    this.workerId = 'W-' + Math.floor(1000 + Math.random() * 9000);
  }
  next();
});

module.exports = mongoose.model('Worker', workerSchema);
