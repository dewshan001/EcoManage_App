const express = require('express');
const router = express.Router();
const { createTask, getMyTasks, completeTask, getAllTasks } = require('../controllers/taskController');
const { protect, manager } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, manager, createTask)
  .get(protect, manager, getAllTasks);

router.route('/my-tasks')
  .get(protect, getMyTasks);

router.route('/:id/complete')
  .put(protect, completeTask);

module.exports = router;
