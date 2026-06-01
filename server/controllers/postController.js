const { isMongooseConnected } = require('../config/db');
const Post = require('../models/Post');
const User = require('../models/User');
const jsonDb = require('../config/jsonDb');

const PREDEFINED_CATEGORIES = [
  'Technology',
  'Programming',
  'AI',
  'Education',
  'Web Development',
  'Mobile Development',
  'Cloud Computing'
];

// @desc    Get all blog posts (with search, category filter, and pagination)
// @route   GET /api/posts
// @access  Public
const getPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 6;
    const skip = (page - 1) * limit;
    const { category, search, author } = req.query;

    const query = {};

    // Filter by Category
    if (category) {
      query.category = category;
    }

    // Filter by Author
    if (author) {
      query.author = author;
    }

    // Search query filter (title, content)
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }

    let posts = [];
    let total = 0;

    if (isMongooseConnected()) {
      total = await Post.countDocuments(query);
      posts = await Post.find(query)
        .populate('author', 'name email profileImage bio')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);
    } else {
      const allMatchingPosts = await jsonDb.posts.find(query);
      total = allMatchingPosts.length;
      posts = allMatchingPosts.slice(skip, skip + limit);
    }

    res.status(200).json({
      posts,
      page,
      pages: Math.ceil(total / limit),
      total
    });
  } catch (error) {
    console.error('Get Posts Error:', error);
    res.status(500).json({ message: 'Server error while fetching posts' });
  }
};

// @desc    Get a single blog post by ID + related & recent posts
// @route   GET /api/posts/:id
// @access  Public
const getPostById = async (req, res) => {
  const postId = req.params.id;

  try {
    let post;
    let relatedPosts = [];
    let recentPosts = [];

    if (isMongooseConnected()) {
      post = await Post.findById(postId).populate('author', 'name email profileImage bio');
      if (post) {
        // Related posts: same category, excluding current post
        relatedPosts = await Post.find({
          category: post.category,
          _id: { $ne: post._id }
        })
          .populate('author', 'name email profileImage')
          .limit(3)
          .sort({ createdAt: -1 });

        // Recent posts: excluding current post
        recentPosts = await Post.find({ _id: { $ne: post._id } })
          .populate('author', 'name email profileImage')
          .limit(3)
          .sort({ createdAt: -1 });
      }
    } else {
      post = await jsonDb.posts.findById(postId);
      if (post) {
        const pId = post._id || post.id;
        // Fetch all posts to filter manually for related & recent
        const allPosts = await jsonDb.posts.find();
        
        relatedPosts = allPosts
          .filter(p => p.category === post.category && p._id !== pId)
          .slice(0, 3);

        recentPosts = allPosts
          .filter(p => p._id !== pId)
          .slice(0, 3);
      }
    }

    if (!post) {
      return res.status(404).json({ message: 'Blog post not found' });
    }

    res.status(200).json({
      post,
      relatedPosts,
      recentPosts
    });
  } catch (error) {
    console.error('Get Post By ID Error:', error);
    res.status(500).json({ message: 'Server error while fetching blog post details' });
  }
};

// @desc    Create a new blog post
// @route   POST /api/posts
// @access  Private
const createPost = async (req, res) => {
  const { title, content, category } = req.body;
  const authorId = req.user._id ? req.user._id.toString() : req.user.id.toString();

  if (!title || !content || !category) {
    return res.status(400).json({ message: 'Please provide a title, content, and category' });
  }

  if (!req.file) {
    return res.status(400).json({ message: 'Please upload a featured image for your post' });
  }

  try {
    let post;
    const featuredImagePath = `/uploads/${req.file.filename}`;

    if (isMongooseConnected()) {
      post = await Post.create({
        title,
        content,
        category,
        featuredImage: featuredImagePath,
        author: authorId
      });
      // Populate author for instant display in frontend
      post = await Post.findById(post._id).populate('author', 'name email profileImage bio');
    } else {
      post = await jsonDb.posts.create({
        title,
        content,
        category,
        featuredImage: featuredImagePath,
        author: authorId
      });
    }

    res.status(201).json({
      message: 'Post created successfully!',
      post
    });
  } catch (error) {
    console.error('Create Post Error:', error);
    res.status(500).json({ message: 'Server error while creating post', error: error.message });
  }
};

// @desc    Update a blog post (Only author)
// @route   PUT /api/posts/:id
// @access  Private (Owner verified by middleware)
const updatePost = async (req, res) => {
  const postId = req.params.id;
  const { title, content, category } = req.body;

  try {
    const updates = {};
    if (title) updates.title = title;
    if (content) updates.content = content;
    if (category) updates.category = category;
    if (req.file) {
      updates.featuredImage = `/uploads/${req.file.filename}`;
    }

    let updatedPost;

    if (isMongooseConnected()) {
      updatedPost = await Post.findByIdAndUpdate(
        postId,
        { $set: updates },
        { new: true, runValidators: true }
      ).populate('author', 'name email profileImage bio');
    } else {
      updatedPost = await jsonDb.posts.findByIdAndUpdate(postId, updates);
    }

    res.status(200).json({
      message: 'Post updated successfully!',
      post: updatedPost
    });
  } catch (error) {
    console.error('Update Post Error:', error);
    res.status(500).json({ message: 'Server error while updating post', error: error.message });
  }
};

// @desc    Delete a blog post (Only author)
// @route   DELETE /api/posts/:id
// @access  Private (Owner verified by middleware)
const deletePost = async (req, res) => {
  const postId = req.params.id;

  try {
    if (isMongooseConnected()) {
      await Post.findByIdAndDelete(postId);
    } else {
      await jsonDb.posts.findByIdAndDelete(postId);
    }

    res.status(200).json({ message: 'Post removed successfully!' });
  } catch (error) {
    console.error('Delete Post Error:', error);
    res.status(500).json({ message: 'Server error while removing post' });
  }
};

// @desc    Search for blog posts globally
// @route   GET /api/posts/search
// @access  Public
const searchPosts = async (req, res) => {
  try {
    const searchQuery = req.query.q || '';
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 6;
    const skip = (page - 1) * limit;

    const query = {
      $or: [
        { title: { $regex: searchQuery, $options: 'i' } },
        { content: { $regex: searchQuery, $options: 'i' } }
      ]
    };

    let posts = [];
    let total = 0;

    if (isMongooseConnected()) {
      total = await Post.countDocuments(query);
      posts = await Post.find(query)
        .populate('author', 'name email profileImage')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);
    } else {
      const allMatchingPosts = await jsonDb.posts.find(query);
      total = allMatchingPosts.length;
      posts = allMatchingPosts.slice(skip, skip + limit);
    }

    res.status(200).json({
      posts,
      page,
      pages: Math.ceil(total / limit),
      total
    });
  } catch (error) {
    console.error('Search Posts Error:', error);
    res.status(500).json({ message: 'Server error while searching posts' });
  }
};

// @desc    Get all predefined categories
// @route   GET /api/categories
// @access  Public
const getCategories = async (req, res) => {
  res.status(200).json(PREDEFINED_CATEGORIES);
};

module.exports = {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  searchPosts,
  getCategories
};
