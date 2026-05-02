const express = require('express');
const router = express.Router();
const { createPickup, getMyPickups, getAllPickups, updatePickup, payPickup } = require('../controllers/pickupController');
const { protect, manager } = require('../middleware/authMiddleware');
const { upload } = require('../config/cloudinary');

router.route('/')
  .post(protect, upload.single('image'), createPickup)
  .get(protect, manager, getAllPickups);

router.route('/my-pickups')
  .get(protect, getMyPickups);

router.route('/:id')
  .put(protect, manager, updatePickup);

router.route('/:id/pay')
  .put(protect, payPickup);

module.exports = router;
