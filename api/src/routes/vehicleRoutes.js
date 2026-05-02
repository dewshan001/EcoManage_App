const express = require('express');
const router = express.Router();
const { getVehicles, createVehicle, updateVehicle, deleteVehicle } = require('../controllers/vehicleController');
const { protect, admin, manager } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, manager, getVehicles)
  .post(protect, admin, createVehicle);

router.route('/:id')
  .put(protect, manager, updateVehicle)
  .delete(protect, admin, deleteVehicle);

module.exports = router;
