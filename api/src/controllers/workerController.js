const Worker = require('../models/Worker');

// @desc    Get all workers
// @route   GET /api/workers
// @access  Private/Admin
const getWorkers = async (req, res) => {
  try {
    const workers = await Worker.find({});
    res.json(workers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new worker
// @route   POST /api/workers
// @access  Private/Admin
const createWorker = async (req, res) => {
  const { name, email, password, role, specialty, contact } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Please provide all required fields (name, email, password)' });
  }

  try {
    const workerExists = await Worker.findOne({ email });

    if (workerExists) {
      return res.status(400).json({ message: 'Worker already exists with this email' });
    }

    const worker = await Worker.create({
      name,
      email,
      password,
      role,
      specialty,
      contact,
    });

    res.status(201).json(worker);
  } catch (error) {
    console.error('Worker Creation Error:', error);
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete worker
// @route   DELETE /api/workers/:id
// @access  Private/Admin
const deleteWorker = async (req, res) => {
  try {
    const worker = await Worker.findById(req.params.id);

    if (worker) {
      await Worker.deleteOne({ _id: worker._id });
      res.json({ message: 'Worker removed' });
    } else {
      res.status(404).json({ message: 'Worker not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getWorkers,
  createWorker,
  deleteWorker,
};
