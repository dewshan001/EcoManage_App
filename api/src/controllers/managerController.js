const User = require('../models/User');

// @desc    Get all managers
// @route   GET /api/managers
// @access  Private/Admin
const getManagers = async (req, res) => {
  try {
    const managers = await User.find({ role: 'manager' }).select('-password');
    res.json(managers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a manager account
// @route   POST /api/managers
// @access  Private/Admin
const createManager = async (req, res) => {
  const { name, email, password, address } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Please provide all required fields' });
  }

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const manager = await User.create({
      name,
      email,
      password,
      address,
      role: 'manager'
    });

    res.status(201).json({
      _id: manager._id,
      name: manager.name,
      email: manager.email,
      role: manager.role,
      address: manager.address
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete manager account
// @route   DELETE /api/managers/:id
// @access  Private/Admin
const deleteManager = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (user && user.role === 'manager') {
      await User.deleteOne({ _id: user._id });
      res.json({ message: 'Manager removed' });
    } else {
      res.status(404).json({ message: 'Manager not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getManagers,
  createManager,
  deleteManager
};
