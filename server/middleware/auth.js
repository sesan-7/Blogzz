const jwt = require('jsonwebtoken');
const { isMongooseConnected } = require('../config/db');
const User = require('../models/User');
const jsonDb = require('../config/jsonDb');

const protect = async (req, res, next) => {
  let token;

  // Check authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_blog_app_key_for_dev_purposes_12345');

      // Fetch user based on database connection state
      if (isMongooseConnected()) {
        req.user = await User.findById(decoded.id).select('-password');
      } else {
        const fallbackUser = await jsonDb.users.findById(decoded.id || decoded._id);
        if (fallbackUser) {
          const { password, ...userWithoutPassword } = fallbackUser;
          req.user = userWithoutPassword;
        }
      }

      if (!req.user) {
        return res.status(401).json({ message: 'Not authorized, user not found' });
      }

      next();
    } catch (error) {
      console.error('JWT Verification Error:', error.message);
      return res.status(401).json({ message: 'Not authorized, token failed or expired' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }
};

module.exports = { protect };
