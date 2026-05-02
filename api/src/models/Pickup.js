const mongoose = require('mongoose');

const pickupSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    image: {
      type: String,
      required: true,
    },
    location: {
      address: { type: String, required: true },
      latitude: { type: Number },
      longitude: { type: Number },
    },
    status: {
      type: String,
      required: true,
      enum: ['pending', 'approved', 'rejected', 'scheduled', 'paid', 'completed', 'cancelled'],
      default: 'pending',
    },
    assignedWorker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    assignedVehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
    },
    billAmount: {
      type: Number,
      default: 0,
    },
    description: {
      type: String,
    },
    scheduledDate: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

const Pickup = mongoose.model('Pickup', pickupSchema);

module.exports = Pickup;
