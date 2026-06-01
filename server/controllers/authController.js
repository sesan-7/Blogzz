const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { isMongooseConnected } = require('../config/db');
const User = require('../models/User');
const jsonDb = require('../config/jsonDb');

// Helper to generate JWT Token
const generateToken = (id) => {
  return jwt.sign(
    { id }, 
    process.env.JWT_SECRET || 'super_secret_blog_app_key_for_dev_purposes_12345', 
    { expiresIn: process.env.JWT_EXPIRES_IN || '30d' }
  );
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  const { name, email, password, bio } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Please provide name, email, and password' });
  }

  try {
    let userExists;

    // Check if user already exists
    if (isMongooseConnected()) {
      userExists = await User.findOne({ email });
    } else {
      userExists = await jsonDb.users.findOne({ email });
    }

    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    let user;
    if (isMongooseConnected()) {
      user = await User.create({
        name,
        email,
        password: hashedPassword,
        bio: bio || '',
        profileImage: req.file ? `/uploads/${req.file.filename}` : '/uploads/default-avatar.png'
      });
    } else {
      user = await jsonDb.users.create({
        name,
        email,
        password: hashedPassword,
        bio: bio || '',
        profileImage: req.file ? `/uploads/${req.file.filename}` : '/uploads/default-avatar.png'
      });
    }

    const userId = user._id || user.id;

    res.status(201).json({
      _id: userId,
      name: user.name,
      email: user.email,
      bio: user.bio,
      profileImage: user.profileImage,
      token: generateToken(userId)
    });
  } catch (error) {
    console.error('Register Error:', error);
    res.status(500).json({ message: 'Server error during user registration', error: error.message });
  }
};

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Please provide email and password' });
  }

  try {
    let user;

    // Find user
    if (isMongooseConnected()) {
      user = await User.findOne({ email });
    } else {
      user = await jsonDb.users.findOne({ email });
    }

    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials. User not found.' });
    }

    // Check password match
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials. Password incorrect.' });
    }

    const userId = user._id || user.id;

    res.status(200).json({
      _id: userId,
      name: user.name,
      email: user.email,
      bio: user.bio,
      profileImage: user.profileImage,
      token: generateToken(userId)
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ message: 'Server error during login', error: error.message });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    // req.protect middleware already fetched the user and attached to req.user
    res.status(200).json(req.user);
  } catch (error) {
    console.error('Get Me Error:', error);
    res.status(500).json({ message: 'Server error while fetching current session user' });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe
};
