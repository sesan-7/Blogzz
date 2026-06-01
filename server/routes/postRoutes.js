const express = require('express');
const router = express.Router();
const {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  searchPosts,
  getCategories
} = require('../controllers/postController');
const { protect } = require('../middleware/auth');
const { authorizeOwner } = require('../middleware/authorizeOwner');
const upload = require('../middleware/upload');

// Public search and category query endpoints (must be defined BEFORE dynamic /:id route!)
router.get('/search', searchPosts);
router.get('/categories', getCategories);

// Standard CRUD endpoints
router.get('/', getPosts);
router.get('/:id', getPostById);

// Protected create endpoint
router.post('/', protect, upload.single('featuredImage'), createPost);

// Protected owner-only update and delete endpoints
router.put('/:id', protect, authorizeOwner, upload.single('featuredImage'), updatePost);
router.delete('/:id', protect, authorizeOwner, deletePost);

module.exports = router;
