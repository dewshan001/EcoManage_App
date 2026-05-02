const Pickup = require('../models/Pickup');
const Worker = require('../models/Worker');
const Vehicle = require('../models/Vehicle');

// @desc    Create new pickup request
// @route   POST /api/pickups
// @access  Private
const createPickup = async (req, res) => {
  try {
    const { address, latitude, longitude, description } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a photo of the garbage' });
    }

    const pickup = await Pickup.create({
      user: req.user._id,
      image: req.file.path,
      location: {
        address,
        latitude,
        longitude,
      },
      description,
    });

    res.status(201).json(pickup);
  } catch (error) {
    console.error('Error in createPickup:', error);
    res.status(500).json({ message: 'Server error creating pickup', error: error.message });
  }
};

// @desc    Get logged in user pickups
// @route   GET /api/pickups/my-pickups
// @access  Private
const getMyPickups = async (req, res) => {
  try {
    const pickups = await Pickup.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(pickups);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all pickups (Manager/Admin)
// @route   GET /api/pickups
// @access  Private/Manager
const getAllPickups = async (req, res) => {
  try {
    const pickups = await Pickup.find({})
      .populate('user', 'name email')
      .populate('assignedWorker', 'name role')
      .populate('assignedVehicle', 'name registrationNumber')
      .sort({ createdAt: -1 });
    res.json(pickups);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update pickup assignment and status
// @route   PUT /api/pickups/:id
// @access  Private/Manager
const updatePickup = async (req, res) => {
  try {
    const pickup = await Pickup.findById(req.params.id);

    if (pickup) {
      pickup.status = req.body.status || pickup.status;
      pickup.assignedWorker = req.body.assignedWorker || pickup.assignedWorker;
      pickup.assignedVehicle = req.body.assignedVehicle || pickup.assignedVehicle;
      pickup.billAmount = req.body.billAmount !== undefined ? req.body.billAmount : pickup.billAmount;
      pickup.scheduledDate = req.body.scheduledDate || pickup.scheduledDate;

      const updatedPickup = await pickup.save();
      res.json(updatedPickup);
    } else {
      res.status(404).json({ message: 'Pickup not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    User pay for pickup
// @route   PUT /api/pickups/:id/pay
// @access  Private
const payPickup = async (req, res) => {
  try {
    const pickup = await Pickup.findById(req.params.id);

    if (pickup) {
      if (pickup.user.toString() !== req.user._id.toString()) {
        return res.status(401).json({ message: 'Not authorized' });
      }
      if (pickup.status !== 'approved') {
        return res.status(400).json({ message: 'Pickup must be approved before payment' });
      }

      pickup.status = 'paid';
      const updatedPickup = await pickup.save();
      res.json(updatedPickup);
    } else {
      res.status(404).json({ message: 'Pickup not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createPickup,
  getMyPickups,
  getAllPickups,
  updatePickup,
  payPickup,
};
