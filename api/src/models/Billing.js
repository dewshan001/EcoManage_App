const mongoose = require('mongoose');

const billingSchema = new mongoose.Schema(
  {
    pickup: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'Pickup',
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    invoiceId: {
      type: String,
      required: true,
      unique: true,
    },
    status: {
      type: String,
      required: true,
      enum: ['unpaid', 'paid'],
      default: 'unpaid',
    },
    taskType: {
      type: String,
      default: 'General Waste',
    },
    wasteFee: {
      type: Number,
      required: true,
    },
    laborFee: {
      type: Number,
      required: true,
    },
    vehicleFee: {
      type: Number,
      required: true,
    },
    discount: {
      type: Number,
      default: 0,
    },
    total: {
      type: Number,
      required: true,
    },
    paidAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Auto-generate invoice ID before validation
billingSchema.pre('validate', function () {
  if (!this.invoiceId) {
    this.invoiceId = 'INV-' + Math.floor(100000 + Math.random() * 900000);
  }
});

const Billing = mongoose.model('Billing', billingSchema);

module.exports = Billing;
