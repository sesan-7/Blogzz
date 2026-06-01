const mongoose = require('mongoose');

const PREDEFINED_CATEGORIES = [
  'Technology',
  'Programming',
  'AI',
  'Education',
  'Web Development',
  'Mobile Development',
  'Cloud Computing'
];

const PostSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a blog title'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  content: {
    type: String,
    required: [true, 'Please add blog content']
  },
  category: {
    type: String,
    required: [true, 'Please select a category'],
    enum: {
      values: PREDEFINED_CATEGORIES,
      message: 'Please select a valid category from: ' + PREDEFINED_CATEGORIES.join(', ')
    }
  },
  featuredImage: {
    type: String,
    required: [true, 'Please upload a featured image']
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
PostSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Post', PostSchema);
