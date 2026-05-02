const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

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
  },
  password: {
    type: String,
  }
}, {
  timestamps: true,
});

// Method to compare entered password with hashed password
workerSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Middleware to hash password before saving
workerSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return;
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  } catch (err) {
    throw err;
  }
});

// Auto-generate worker ID if not provided
workerSchema.pre('save', function() {
  if (!this.workerId) {
    this.workerId = 'W-' + Math.floor(1000 + Math.random() * 9000);
  }
});

module.exports = mongoose.model('Worker', workerSchema);
