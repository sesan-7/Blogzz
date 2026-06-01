const express = require('express');
const router = express.Router();
const { getUserProfile, updateUserProfile } = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

// GET /api/users/:id - Public profile
router.get('/:id', getUserProfile);

// PUT /api/users/update - Protected profile edit (with optional avatar upload)
router.put('/update', protect, upload.single('profileImage'), updateUserProfile);

module.exports = router;
