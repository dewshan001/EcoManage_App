const express = require('express');
const router = express.Router();
const { getWorkers, createWorker, deleteWorker } = require('../controllers/workerController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, admin, getWorkers)
  .post(protect, admin, createWorker);

router.route('/:id')
  .delete(protect, admin, deleteWorker);

module.exports = router;
