const express = require('express');
const router = express.Router();
const { getUsers, updateUserProfile, updateProfilePicture, createUser, deleteUser } = require('../controllers/userController');
const { protect, admin } = require('../middleware/authMiddleware');
const { upload } = require('../config/cloudinary');

router.route('/')
  .get(protect, admin, getUsers)
  .post(protect, admin, createUser);

router.route('/:id')
  .delete(protect, admin, deleteUser);

router.route('/profile')
  .put(protect, updateUserProfile);

router.route('/profile-picture')
  .post(protect, upload.single('image'), updateProfilePicture);

module.exports = router;
