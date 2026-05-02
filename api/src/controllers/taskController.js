const Task = require('../models/Task');
const Pickup = require('../models/Pickup');
const Vehicle = require('../models/Vehicle');
const Worker = require('../models/Worker');

// @desc    Create a new task and assign resources
// @route   POST /api/tasks
// @access  Private/Manager
const createTask = async (req, res) => {
  try {
    const { pickupId, workerIds, vehicleId, notes } = req.body;

    const pickup = await Pickup.findById(pickupId);
    if (!pickup) {
      return res.status(404).json({ message: 'Pickup not found' });
    }

    if (pickup.status !== 'approved' && pickup.status !== 'paid') {
      return res.status(400).json({ message: 'Pickup must be approved before creating a task' });
    }

    const task = await Task.create({
      pickup: pickupId,
      workers: workerIds,
      vehicle: vehicleId,
      notes,
    });

    // Update pickup status to scheduled/tasked
    pickup.status = 'scheduled';
    await pickup.save();

    // Update vehicle status
    if (vehicleId) {
      await Vehicle.findByIdAndUpdate(vehicleId, { status: 'In Use' });
    }

    // Update workers status
    if (workerIds && workerIds.length > 0) {
      await Worker.updateMany({ _id: { $in: workerIds } }, { status: 'On Duty' });
    }

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get tasks for logged in worker
// @route   GET /api/tasks/my-tasks
// @access  Private
const getMyTasks = async (req, res) => {
  try {
    // Note: This assumes worker ID matches User ID if using the same collection or linked
    // If Workers and Users are separate, we need to handle that.
    // Given the flow, workers probably login via the app too.
    const tasks = await Task.find({ workers: req.user._id })
      .populate('pickup')
      .populate('vehicle')
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update task status (Worker complete task)
// @route   PUT /api/tasks/:id/complete
// @access  Private
const completeTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (task) {
      task.status = 'completed';
      task.completedAt = Date.now();
      await task.save();

      // Also update the associated pickup to completed
      const pickup = await Pickup.findById(task.pickup);
      if (pickup) {
        pickup.status = 'completed';
        await pickup.save();
      }

      // Update vehicle status back to Available
      if (task.vehicle) {
        await Vehicle.findByIdAndUpdate(task.vehicle, { status: 'Available' });
      }

      // Update workers status back to Available
      if (task.workers && task.workers.length > 0) {
        await Worker.updateMany({ _id: { $in: task.workers } }, { status: 'Available' });
      }

      res.json(task);
    } else {
      res.status(404).json({ message: 'Task not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all tasks (Manager)
// @route   GET /api/tasks
// @access  Private/Manager
const getAllTasks = async (req, res) => {
  try {
    const tasks = await Task.find({})
      .populate('pickup')
      .populate('workers', 'name email role')
      .populate('vehicle')
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createTask,
  getMyTasks,
  completeTask,
  getAllTasks,
};
