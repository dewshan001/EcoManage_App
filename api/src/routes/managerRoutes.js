const express = require('express');
const router = express.Router();
const { getManagers, createManager, deleteManager } = require('../controllers/managerController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, admin, getManagers)
  .post(protect, admin, createManager);

router.route('/:id')
  .delete(protect, admin, deleteManager);

module.exports = router;
