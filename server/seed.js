require('dotenv').config();
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
const { connectDB, isMongooseConnected } = require('./config/db');

// Import Schemas
const User = require('./models/User');
const Post = require('./models/Post');

const PREDEFINED_CATEGORIES = [
  'Technology',
  'Programming',
  'AI',
  'Education',
  'Web Development',
  'Mobile Development',
  'Cloud Computing'
];

const seedData = async () => {
  console.log('🌱 Starting database seeding process...');

  // Hashing password for all users
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('password123', salt);

  const rawUsers = [
    {
      _id: '657d4f964319c5c24bb09e11',
      name: 'Emma Watson',
      email: 'emma@blogapp.com',
      password: hashedPassword,
      bio: 'Professional tech journalist, AI enthusiast, and digital content creator. Loving the future of software engineering.',
      profileImage: '/uploads/default-avatar.png',
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      _id: '657d4f964319c5c24bb09e12',
      name: 'John Developer',
      email: 'john@blogapp.com',
      password: hashedPassword,
      bio: 'Full Stack Engineer with 8+ years of experience building scalable Javascript architectures. Core React contributor.',
      profileImage: '/uploads/default-avatar.png',
      createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      _id: '657d4f964319c5c24bb09e13',
      name: 'Clara Cloud',
      email: 'clara@blogapp.com',
      password: hashedPassword,
      bio: 'DevOps wizard and cloud-native solutions architect. Demystifying AWS, Kubernetes, and serverless computing.',
      profileImage: '/uploads/default-avatar.png',
      createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  const rawPosts = [
    {
      title: 'The Future of Web Development in the Age of AI',
      content: `<h2>How AI Is Changing the Game for Developers</h2>
      <p>The landscape of web development is evolving at an unprecedented pace. With generative AI tools like GitHub Copilot, ChatGPT, and deep learning agents, developers are writing code faster, debugging smarter, and automating routine operations. But what does this mean for the future of the profession?</p>
      
      <h3>1. Automated Scaffolding & Code Generation</h3>
      <p>We are moving from manual boilerplate writing to high-level prompting and custom template generation. While syntax writing is becoming automated, the core skill of a developer is shifting towards software architecture, security auditing, and systems integration.</p>

      <h3>2. Intelligent UX & Client-Side Logic</h3>
      <p>AI is not just writing the websites; it is running on them. Modern web applications are embedding client-side model inferences, personalized user flows, and real-time contextual feedback directly in the browser.</p>

      <blockquote>"The web of tomorrow will not just be interactive; it will be highly intuitive and fully personalized."</blockquote>

      <p>As web developers, the best way to secure your career is to embrace these AI tools as superchargers, leveraging them to build more creative, reliable, and premium applications.</p>`,
      category: 'Web Development',
      featuredImage: '/uploads/seeded-blog-banner.png',
      author: '657d4f964319c5c24bb09e12',
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      title: 'Demystifying Large Language Models (LLMs)',
      content: `<h2>Understanding Transformers and Generative Pretrained AI</h2>
      <p>Artificial Intelligence has experienced a colossal breakthrough with the rise of Large Language Models (LLMs). But beneath the conversational replies and code generation lies a mathematical architecture called the Transformer.</p>
      
      <h3>How do LLMs Work?</h3>
      <p>At their core, LLMs are next-token predictors. By training on billions of pages of text, they learn the statistical relationships between words (or tokens). They do not "think" in the human sense, but calculate highly sophisticated probability distributions in multi-dimensional space.</p>
      
      <h3>The Importance of Context Windows</h3>
      <p>The context window determines how much information a model can retrieve at once during a conversation. Newer models have massive context windows, enabling them to process entire books or repositories of code simultaneously.</p>
      
      <p>We are just scratch the surface of AI agent capabilities. Integrating LLMs into everyday tools is transforming how industries process and understand complex documents.</p>`,
      category: 'AI',
      featuredImage: '/uploads/seeded-blog-banner.png',
      author: '657d4f964319c5c24bb09e11',
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      title: 'Why Cloud Native Architecture is a Must in 2026',
      content: `<h2>Building Resilient, Scalable, and Self-Healing Apps</h2>
      <p>Monoliths are a relic of the past. To survive in today's high-traffic environment, modern enterprise applications must leverage the full power of cloud computing.</p>
      
      <h3>The Key Pillars of Cloud-Native Development:</h3>
      <ul>
        <li><strong>Microservices:</strong> Decoupled services that can fail and upgrade independently without crashing the system.</li>
        <li><strong>Containerization:</strong> Bundling services with dependencies in Docker containers to guarantee "runs-everywhere" stability.</li>
        <li><strong>Kubernetes Orchestration:</strong> Automated load balancing, scaling, and recovery.</li>
        <li><strong>Serverless Functions:</strong> Event-driven scaling that optimizes cost by charging only during execution.</li>
      </ul>

      <p>Adopting a cloud-native strategy decreases time-to-market, optimizes hosting bills, and guarantees 99.99% uptime for global customers.</p>`,
      category: 'Cloud Computing',
      featuredImage: '/uploads/seeded-blog-banner.png',
      author: '657d4f964319c5c24bb09e13',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      title: 'Mastering JavaScript Closures and Scope',
      content: `<h2>Deep Dive Into JavaScript Core Engine Mechanics</h2>
      <p>Ask a developer how lexical scoping works, and they might give you a vague answer. But mastering closures is the boundary line between a junior and a senior JavaScript engineer.</p>
      
      <h3>What is a Closure?</h3>
      <p>A closure is the combination of a function bundled together (enclosed) with references to its surrounding state (the lexical environment). In other words, a closure gives an inner function access to the outer function's scope even after the outer function has finished executing.</p>
      
      <h3>Practical Use Cases:</h3>
      <p>Closures are incredibly useful for maintaining private state, creating factory functions, and implementing memoization/caching patterns in vanilla JS applications.</p>`,
      category: 'Programming',
      featuredImage: '/uploads/seeded-blog-banner.png',
      author: '657d4f964319c5c24bb09e12',
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      title: 'Top 5 Developer Trends to Watch in 2026',
      content: `<h2>Stay Ahead of the Tech Curve</h2>
      <p>Keeping up with the fast-paced tech world can feel exhausting. To focus your efforts, here are the top 5 paradigms taking over standard developer operations this year:</p>
      
      <ol>
        <li><strong>Agentic Frameworks:</strong> Code-bases that deploy orchestrator AIs to solve problems autonomously.</li>
        <li><strong>Edge State Synchronization:</strong> Distributed client DB sync engines (like CRDTs) that provide instant, offline-first collaborative writing.</li>
        <li><strong>TypeScript as a standard:</strong> Vanilla JS is fading out of new enterprise scaffolds completely.</li>
        <li><strong>Tailwind CSS v4:</strong> Unifying styling under pure CSS compilers without bulky configs.</li>
        <li><strong>Serverless WebSockets:</strong> Real-time syncing without maintaining expensive persistent server nodes.</li>
      </ol>`,
      category: 'Technology',
      featuredImage: '/uploads/seeded-blog-banner.png',
      author: '657d4f964319c5c24bb09e11',
      createdAt: new Date(Date.now()).toISOString(),
      updatedAt: new Date(Date.now()).toISOString()
    }
  ];

  // Try checking DB type
  const isMongoose = await connectDB();

  if (isMongoose) {
    try {
      // Seed real MongoDB
      console.log('⚙️  Detected active MongoDB connection. Wiping existing data...');
      await User.deleteMany({});
      await Post.deleteMany({});

      console.log('✍️  Writing seeded Users to MongoDB...');
      const createdUsers = await User.insertMany(rawUsers);

      console.log('✍️  Writing seeded Posts to MongoDB...');
      // Map post author placeholders to real user ObjectIds
      const postsWithRealAuthors = rawPosts.map(post => {
        const matchingUser = createdUsers.find(u => 
          (post.author === '657d4f964319c5c24bb09e12' && u.email === 'john@blogapp.com') ||
          (post.author === '657d4f964319c5c24bb09e11' && u.email === 'emma@blogapp.com') ||
          (post.author === '657d4f964319c5c24bb09e13' && u.email === 'clara@blogapp.com')
        );
        return {
          ...post,
          author: matchingUser ? matchingUser._id : createdUsers[0]._id
        };
      });

      await Post.insertMany(postsWithRealAuthors);
      console.log('✅ MongoDB Database seeded successfully!');
      process.exit(0);
    } catch (err) {
      console.error('❌ Error seeding MongoDB:', err);
      process.exit(1);
    }
  } else {
    // Seed local JSON Fallback database
    try {
      console.log('⚙️  No active MongoDB. Seeding local JSON files...');
      
      const DATA_DIR = path.join(__dirname, 'data');
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }

      fs.writeFileSync(path.join(DATA_DIR, 'users.json'), JSON.stringify(rawUsers, null, 2));
      
      // Seed posts using direct references
      const jsonPosts = rawPosts.map((post, idx) => ({
        _id: `post_seed_id_${idx + 1}`,
        ...post
      }));
      fs.writeFileSync(path.join(DATA_DIR, 'posts.json'), JSON.stringify(jsonPosts, null, 2));

      console.log('✅ Local JSON database files seeded successfully!');
      process.exit(0);
    } catch (err) {
      console.error('❌ Error seeding local JSON files:', err);
      process.exit(1);
    }
  }
};

seedData();
