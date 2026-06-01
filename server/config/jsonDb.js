const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '../data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const POSTS_FILE = path.join(DATA_DIR, 'posts.json');

// Ensure data directory and files exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const initFile = (filePath, defaultData) => {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2));
  }
};

initFile(USERS_FILE, []);
initFile(POSTS_FILE, []);

const readData = (filePath) => {
  try {
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error(`Error reading ${filePath}:`, err);
    return [];
  }
};

const writeData = (filePath, data) => {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error(`Error writing ${filePath}:`, err);
  }
};

// Simple ID Generator
const generateId = () => Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

const jsonDb = {
  users: {
    find: async (filter = {}) => {
      const users = readData(USERS_FILE);
      return users.filter(user => {
        return Object.entries(filter).every(([key, value]) => user[key] === value);
      });
    },
    findOne: async (filter = {}) => {
      const users = readData(USERS_FILE);
      return users.find(user => {
        return Object.entries(filter).every(([key, value]) => user[key] === value);
      }) || null;
    },
    findById: async (id) => {
      const users = readData(USERS_FILE);
      return users.find(u => u._id === id || u.id === id) || null;
    },
    create: async (userData) => {
      const users = readData(USERS_FILE);
      const newUser = {
        _id: generateId(),
        name: userData.name,
        email: userData.email,
        password: userData.password, // already hashed by controller
        profileImage: userData.profileImage || '/uploads/default-avatar.png',
        bio: userData.bio || '',
        createdAt: new Date().toISOString()
      };
      users.push(newUser);
      writeData(USERS_FILE, users);
      return newUser;
    },
    findByIdAndUpdate: async (id, updateData, options = {}) => {
      const users = readData(USERS_FILE);
      const index = users.findIndex(u => u._id === id);
      if (index === -1) return null;

      // Update fields
      users[index] = {
        ...users[index],
        ...updateData,
        _id: id // preserve ID
      };
      writeData(USERS_FILE, users);
      return users[index];
    }
  },
  posts: {
    find: async (filter = {}, options = {}) => {
      let posts = readData(POSTS_FILE);

      // Category filter
      if (filter.category) {
        posts = posts.filter(p => p.category.toLowerCase() === filter.category.toLowerCase());
      }

      // Author filter
      if (filter.author) {
        posts = posts.filter(p => p.author === filter.author);
      }

      // Search query (title, content)
      if (filter.$or) {
        const titleRegex = new RegExp(filter.$or[0].title?.$regex || '', 'i');
        const contentRegex = new RegExp(filter.$or[1].content?.$regex || '', 'i');
        posts = posts.filter(p => titleRegex.test(p.title) || contentRegex.test(p.content));
      }

      // Sorting
      if (options.sort) {
        const sortField = Object.keys(options.sort)[0];
        const sortOrder = options.sort[sortField];
        posts.sort((a, b) => {
          let valA = a[sortField];
          let valB = b[sortField];
          if (sortField === 'createdAt' || sortField === 'updatedAt') {
            valA = new Date(valA);
            valB = new Date(valB);
          }
          if (sortOrder === -1) {
            return valB > valA ? 1 : -1;
          } else {
            return valA > valB ? 1 : -1;
          }
        });
      } else {
        // Default sort descending by createdAt
        posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      }

      // Populate author
      const users = readData(USERS_FILE);
      posts = posts.map(post => {
        const authorInfo = users.find(u => u._id === post.author) || {
          _id: post.author,
          name: 'Unknown Author',
          email: '',
          profileImage: '/uploads/default-avatar.png'
        };
        return {
          ...post,
          author: authorInfo
        };
      });

      return posts;
    },
    findById: async (id) => {
      const posts = readData(POSTS_FILE);
      const post = posts.find(p => p._id === id) || null;
      if (!post) return null;

      // Populate author
      const users = readData(USERS_FILE);
      const authorInfo = users.find(u => u._id === post.author) || {
        _id: post.author,
        name: 'Unknown Author',
        profileImage: '/uploads/default-avatar.png'
      };

      return {
        ...post,
        author: authorInfo
      };
    },
    create: async (postData) => {
      const posts = readData(POSTS_FILE);
      const newPost = {
        _id: generateId(),
        title: postData.title,
        content: postData.content,
        category: postData.category,
        featuredImage: postData.featuredImage || '',
        author: postData.author, // user ID
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      posts.push(newPost);
      writeData(POSTS_FILE, posts);

      // Return with populated author
      const users = readData(USERS_FILE);
      const authorInfo = users.find(u => u._id === newPost.author) || {
        _id: newPost.author,
        name: 'Unknown Author'
      };
      return {
        ...newPost,
        author: authorInfo
      };
    },
    findByIdAndUpdate: async (id, updateData, options = {}) => {
      const posts = readData(POSTS_FILE);
      const index = posts.findIndex(p => p._id === id);
      if (index === -1) return null;

      posts[index] = {
        ...posts[index],
        ...updateData,
        updatedAt: new Date().toISOString(),
        _id: id // preserve ID
      };
      writeData(POSTS_FILE, posts);

      // Return with populated author
      const users = readData(USERS_FILE);
      const authorInfo = users.find(u => u._id === posts[index].author) || {
        _id: posts[index].author,
        name: 'Unknown Author'
      };
      return {
        ...posts[index],
        author: authorInfo
      };
    },
    findByIdAndDelete: async (id) => {
      const posts = readData(POSTS_FILE);
      const index = posts.findIndex(p => p._id === id);
      if (index === -1) return null;

      const deletedPost = posts.splice(index, 1)[0];
      writeData(POSTS_FILE, posts);
      return deletedPost;
    }
  }
};

module.exports = jsonDb;
