const { isMongooseConnected } = require('../config/db');
const Post = require('../models/Post');
const jsonDb = require('../config/jsonDb');

const authorizeOwner = async (req, res, next) => {
  try {
    const postId = req.params.id;
    let post;

    // Fetch the post from either Mongoose or JSON fallback
    if (isMongooseConnected()) {
      post = await Post.findById(postId);
    } else {
      post = await jsonDb.posts.findById(postId);
    }

    if (!post) {
      return res.status(404).json({ message: 'Blog post not found' });
    }

    // Get post author ID (handling populated or unpopulated versions)
    const authorId = post.author._id 
      ? post.author._id.toString() 
      : post.author.toString();

    // Get current user ID
    const currentUserId = req.user._id 
      ? req.user._id.toString() 
      : req.user.id.toString();

    // Compare ownership
    if (authorId !== currentUserId) {
      return res.status(403).json({ 
        message: 'Access denied. You do not have permission to modify or delete this content as you are not the author.' 
      });
    }

    // Attach post to request so controller doesn't have to query it again
    req.post = post;
    next();
  } catch (error) {
    console.error('Authorization Middleware Error:', error.message);
    res.status(500).json({ message: 'Server error during authorization check' });
  }
};

module.exports = { authorizeOwner };
