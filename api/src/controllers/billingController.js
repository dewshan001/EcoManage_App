const Billing = require('../models/Billing');
const Pickup = require('../models/Pickup');

// @desc    Get all invoices
// @route   GET /api/billing
// @access  Private
const getInvoices = async (req, res) => {
  try {
    let query = {};
    
    // Robust role check for managerial access
    const managerialRoles = ['admin', 'manager', 'garbagemanager'];
    const isManagerial = managerialRoles.includes(req.user.role);
    
    if (!isManagerial) {
      // For residents/workers, only show invoices where they are the recipient
      query.user = req.user._id;
    }

    const invoices = await Billing.find(query)
      .populate('user', 'name email')
      .populate('pickup')
      .sort({ createdAt: -1 });

    res.json(invoices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new invoice for a completed pickup
// @route   POST /api/billing
// @access  Private/Manager
const createInvoice = async (req, res) => {
  try {
    const { pickupId, wasteType, wasteFee, laborFee, vehicleFee, discount = 0 } = req.body;

    const pickup = await Pickup.findById(pickupId);
    if (!pickup) {
      return res.status(404).json({ message: 'Pickup not found' });
    }

    if (pickup.status !== 'completed') {
      return res.status(400).json({ message: 'Pickup must be completed before invoicing' });
    }

    // Check if invoice already exists
    const existingInvoice = await Billing.findOne({ pickup: pickupId });
    if (existingInvoice) {
      return res.status(400).json({ message: 'Invoice already exists for this pickup' });
    }

    const wFee = parseFloat(wasteFee) || 0;
    const lFee = parseFloat(laborFee) || 0;
    const vFee = parseFloat(vehicleFee) || 0;
    const dFee = parseFloat(discount) || 0;

    const total = Math.max(0, (wFee + lFee + vFee) - dFee);

    const invoice = await Billing.create({
      pickup: pickupId,
      user: pickup.user,
      taskType: wasteType,
      wasteFee: wFee,
      laborFee: lFee,
      vehicleFee: vFee,
      discount: dFee,
      total,
    });

    res.status(201).json(invoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get completed pickups that need invoicing
// @route   GET /api/billing/pending-tasks
// @access  Private/Manager
const getPendingInvoices = async (req, res) => {
  try {
    // Find all completed pickups
    const completedPickups = await Pickup.find({ status: 'completed' })
      .populate('user', 'name email');

    // Find all pickups that already have invoices
    const invoicedPickupIds = await Billing.find().distinct('pickup');

    // Filter out pickups that already have invoices
    const pendingPickups = completedPickups.filter(
      (p) => !invoicedPickupIds.some((id) => id.toString() === p._id.toString())
    );

    res.json(pendingPickups);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Pay an invoice
// @route   PUT /api/billing/:id/pay
// @access  Private
const payInvoice = async (req, res) => {
  try {
    const invoice = await Billing.findById(req.params.id);

    if (invoice) {
      if (invoice.user.toString() !== req.user._id.toString()) {
        return res.status(401).json({ message: 'Not authorized' });
      }

      invoice.status = 'paid';
      invoice.paidAt = Date.now();
      const updatedInvoice = await invoice.save();
      res.json(updatedInvoice);
    } else {
      res.status(404).json({ message: 'Invoice not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete an invoice
// @route   DELETE /api/billing/:id
// @access  Private/Manager
const deleteInvoice = async (req, res) => {
  try {
    const invoice = await Billing.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }
    
    // Check if authorized (admin/manager/garbagemanager)
    const managerialRoles = ['admin', 'manager', 'garbagemanager'];
    if (!managerialRoles.includes(req.user.role)) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await Billing.findByIdAndDelete(req.params.id);
    res.json({ message: 'Invoice removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getInvoices,
  createInvoice,
  getPendingInvoices,
  payInvoice,
  deleteInvoice,
};
