const Vehicle = require('../models/Vehicle');

// @desc    Get all vehicles
// @route   GET /api/vehicles
// @access  Private/Manager
const getVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find({});
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new vehicle
// @route   POST /api/vehicles
// @access  Private/Admin
const createVehicle = async (req, res) => {
  try {
    const { 
      vehicleId,
      name, 
      registrationNumber, 
      type, 
      capacity, 
      fuelType, 
      driver, 
      status, 
      fuelLevel, 
      location, 
      condition, 
      nextService 
    } = req.body;

    const vehicle = await Vehicle.create({
      vehicleId,
      name,
      registrationNumber,
      type,
      capacity,
      fuelType,
      driver,
      status,
      fuelLevel,
      location,
      condition,
      nextService
    });
    res.status(201).json(vehicle);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update vehicle
// @route   PUT /api/vehicles/:id
// @access  Private/Manager
const updateVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);

    if (vehicle) {
      vehicle.vehicleId = req.body.vehicleId || vehicle.vehicleId;
      vehicle.name = req.body.name || vehicle.name;
      vehicle.registrationNumber = req.body.registrationNumber || vehicle.registrationNumber;
      vehicle.type = req.body.type || vehicle.type;
      vehicle.capacity = req.body.capacity || vehicle.capacity;
      vehicle.fuelType = req.body.fuelType || vehicle.fuelType;
      vehicle.driver = req.body.driver || vehicle.driver;
      vehicle.status = req.body.status || vehicle.status;
      vehicle.fuelLevel = req.body.fuelLevel || vehicle.fuelLevel;
      vehicle.location = req.body.location || vehicle.location;
      vehicle.condition = req.body.condition || vehicle.condition;
      vehicle.nextService = req.body.nextService || vehicle.nextService;

      const updatedVehicle = await vehicle.save();
      res.json(updatedVehicle);
    } else {
      res.status(404).json({ message: 'Vehicle not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete vehicle
// @route   DELETE /api/vehicles/:id
// @access  Private/Admin
const deleteVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);

    if (vehicle) {
      await vehicle.deleteOne();
      res.json({ message: 'Vehicle removed' });
    } else {
      res.status(404).json({ message: 'Vehicle not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getVehicles,
  createVehicle,
  updateVehicle,
  deleteVehicle,
};
