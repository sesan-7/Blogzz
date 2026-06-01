const { isMongooseConnected } = require('../config/db');
const User = require('../models/User');
const Post = require('../models/Post');
const jsonDb = require('../config/jsonDb');

// @desc    Get user profile & statistics by ID
// @route   GET /api/users/:id
// @access  Public
const getUserProfile = async (req, res) => {
  const userId = req.params.id;

  try {
    let user;
    let totalPosts = 0;

    if (isMongooseConnected()) {
      user = await User.findById(userId).select('-password');
      if (user) {
        totalPosts = await Post.countDocuments({ author: userId });
      }
    } else {
      user = await jsonDb.users.findById(userId);
      if (user) {
        // Strip password for security
        const { password, ...userWithoutPassword } = user;
        user = userWithoutPassword;

        // Fetch posts count manually
        const userPosts = await jsonDb.posts.find({ author: userId });
        totalPosts = userPosts.length;
      }
    }

    if (!user) {
      return res.status(404).json({ message: 'User profile not found' });
    }

    res.status(200).json({
      user,
      stats: {
        totalPosts,
        // Mock views and engagement stats to showcase full analytics in user dashboard
        totalViews: totalPosts * 142 + 27, 
        totalComments: totalPosts * 8
      }
    });
  } catch (error) {
    console.error('Get User Profile Error:', error);
    res.status(500).json({ message: 'Server error while fetching user profile' });
  }
};

// @desc    Update user profile details
// @route   PUT /api/users/update
// @access  Private
const updateUserProfile = async (req, res) => {
  const userId = req.user._id ? req.user._id.toString() : req.user.id.toString();
  const { name, bio } = req.body;

  try {
    let updatedUser;

    const updates = {};
    if (name) updates.name = name;
    if (bio !== undefined) updates.bio = bio;
    if (req.file) {
      updates.profileImage = `/uploads/${req.file.filename}`;
    }

    if (isMongooseConnected()) {
      updatedUser = await User.findByIdAndUpdate(
        userId,
        { $set: updates },
        { new: true, runValidators: true }
      ).select('-password');
    } else {
      updatedUser = await jsonDb.users.findByIdAndUpdate(userId, updates);
      if (updatedUser) {
        const { password, ...userWithoutPassword } = updatedUser;
        updatedUser = userWithoutPassword;
      }
    }

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({
      message: 'Profile updated successfully!',
      user: updatedUser
    });
  } catch (error) {
    console.error('Update Profile Error:', error);
    res.status(500).json({ message: 'Server error during profile update', error: error.message });
  }
};

module.exports = {
  getUserProfile,
  updateUserProfile
};
