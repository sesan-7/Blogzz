# InkSpire — Premium MERN Stack Blog Platform

InkSpire is a production-ready, feature-rich full-stack blog application designed for developers, technical writers, and content creators. Built with **React (Vite)** and a robust **Node.js, Express, and MongoDB** backend, it showcases high-fidelity UI aesthetics, context-driven session management, dynamic search indexing, and deep security integrations.

---

## 🚀 Key Features

* **Authentication & Authorization**: Full user registration, logins, secure sessions using **JSON Web Tokens (JWT)**, and password hashing using **bcryptjs**.
* **Owner-Only Security Checks**: Strict backend middleware ensuring that only the original author of an article has permissions to update or delete it.
* **Writer Dashboard & Analytics**: Visual dashboards showcasing personal writing metrics (Total Posts, Simulated Reads, and Engagements) next to manageable posts control tables.
* **Rich Article Authoring Form**: A custom-designed rich text HTML editor with a live rendering preview pane, category selectors, and featured banner file uploads.
* **Smart Database Fallback**: Built-in **local JSON file database adapter** fallback. If no MongoDB server is active, the app automatically switches to secure, stateful local files so all CRUD, logins, and relationships are 100% operational out-of-the-box!
* **Modern Premium Styling**: Vibrant deep-dark glassmorphic themes compiling under **Tailwind CSS v4** and the high-end **Outfit** typography.

---

## 🛠️ Technology Stack

1. **Frontend**:
   * React.js (Vite compiler scaffolding)
   * React Router DOM (Declarative client routing)
   * Axios (API request client with automated token interceptors)
   * Context API (Global auth state synchronization)
   * Tailwind CSS v4 (Compiles utility classes inside index.css)
   * Lucide React (Clean, modern icons pack)
2. **Backend**:
   * Node.js & Express.js (RESTful MVC API router)
   * MongoDB & Mongoose (Document schema modelling)
   * jsonwebtoken (Session tokens generation and signatures)
   * bcryptjs (Password hashing)
   * Multer (Handles multipart image banner and avatar uploads)
   * Local JSON database engine (Smart offline fallback files adapter)

---

## 📂 Project Directory Structure

```
blogApp/
├── package.json               # Root Vite dependencies + developer run scripts
├── vite.config.js             # Vite configuration with Tailwind CSS v4 compiles
├── index.html                 # Main entry template with proper SEO meta tags
├── src/                       # Frontend Source folder
│   ├── assets/                # Local icon assets & image folders
│   ├── components/            # Reusable UI widgets (Navbar, PostCard, Pagination, Custom HTML Editor)
│   ├── context/               # AuthContext global session synchronizer
│   ├── layouts/               # MainLayout wrapping frame
│   ├── pages/                 # Full pages (Home feed, login dashboards, write forms, profile customizers)
│   ├── services/              # Axios client wrapper (api.js) with JWT header auto-injection
│   └── App.jsx                # Main client routing switch table
└── server/                    # Backend Source folder
    ├── config/                # Mongoose database connector & JSON File DB Adapter
    ├── controllers/           # MVC Controllers (authController, postController, userController)
    ├── middleware/            # JWT validation protectors & owner verification guards
    ├── models/                # Mongoose Schemas (User, Post)
    ├── routes/                # Express API routes mapping
    ├── uploads/               # Dynamic directory serving user avatars and cover banners statically
    ├── data/                  # Graceful local JSON databases folder
    ├── seed.js                # Smart DB data seeder
    └── server.js              # Central Express launch server entry point
```

---

## ⚙️ Environment Configurations

Create a `.env` file inside the `server/` directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/blogapp
JWT_SECRET=super_secret_blog_app_key_for_dev_purposes_12345
JWT_EXPIRES_IN=30d
```

---

## 💻 Local Installation & Getting Started

### 1. Prerequisite Installations
Ensure you have **Node.js** (v18+) and **npm** installed on your system.

### 2. Clone and Setup
Install dependencies in the root (frontend) and server (backend) directories:
```bash
# Install Vite Frontend dependencies
npm install

# Install Express Backend dependencies
cd server
npm install
cd ..
```

### 3. Seed Database Content
InkSpire features a **Smart Seeder** script that automatically populates the active database (MongoDB or local JSON fallback files) with rich technical sample posts and writers:
```bash
# Seed the data
node server/seed.js
```

### 4. Run Development Servers
Start both the API backend and Vite client. You can run them in separate terminal tabs:

* **Start the Express API Backend**:
  ```bash
  cd server
  npm run dev
  ```
  *(Launches server on [http://localhost:5000](http://localhost:5000))*

* **Start the React Vite Frontend**:
  ```bash
  # In root folder
  npm run dev
  ```
  *(Launches compiler on [http://localhost:5173](http://localhost:5173))*

---

## 🧠 Hardest Challenge Solved: Secure Auth & Backend Ownership Audits

### The Problem
Allowing anyone to edit or delete posts simply by sending a `PUT` or `DELETE` request containing a post ID is a critical vulnerability. Client-side hiding of buttons is easily bypassed using API tools like Postman or Curl. To satisfy production requirements, the application must verify two levels of access control:
1. **Authentication**: Verify *who* is sending the request using secure JSON Web Tokens.
2. **Authorization**: Verify that the logged-in writer is the *actual owner* of the resource before executing state-changing database writes.

### The Solution
We implemented a robust **two-tier Express Middleware cascade** that acts as a fortress for mutating routes:

#### Tier 1: JWT Signature verification (`server/middleware/auth.js`)
It extracts the token from headers, decrypts the payload signature using our custom `JWT_SECRET`, queries the user model, and appends `req.user` directly to the request:
```javascript
const protect = async (req, res, next) => {
  const token = req.headers.authorization.split(' ')[1];
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  req.user = await User.findById(decoded.id).select('-password');
  next();
};
```

#### Tier 2: Ownership verification (`server/middleware/authorizeOwner.js`)
This middleware runs strictly after `protect`. It extracts `req.params.id`, retrieves the blog post, and compares the post author's ObjectId against the user ID attached by our auth middleware. If they don't match, it blocks the query immediately:
```javascript
const authorizeOwner = async (req, res, next) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  
  if (post.author.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Access Denied: You do not own this post.' });
  }
  
  req.post = post; // Attach post to request to optimize database query counts
  next();
};
```

#### Router Cascade Integration
MUTATION routes are cleanly protected by layering these middlewares before invoking the controllers:
```javascript
// PUT /api/posts/:id (Protected, Owner verified)
router.put('/:id', protect, authorizeOwner, upload.single('featuredImage'), updatePost);

// DELETE /api/posts/:id (Protected, Owner verified)
router.delete('/:id', protect, authorizeOwner, deletePost);
```

On the frontend, **Axios request interceptors** automatically bundle local storage JWT signatures inside `Authorization: Bearer <token>` headers, keeping the authentication flow completely seamless and transparent for the user!

---

## ☁️ Deployment Instructions

### Frontend (Vercel)
Vercel is perfect for hosting Vite React single-page applications:
1. Create a `vercel.json` file in the root directory to handle client routing rewrites:
   ```json
   {
     "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
   }
   ```
2. Set Environment Variables in Vercel settings:
   * `VITE_API_URL` = `https://your-backend-render-url.com/api`

### Backend (Render / Railway)
Render hosts Node/Express API servers efficiently:
1. Create a Web Service pointing to your repository.
2. Set the Root Directory as `server` (or set Build Command to `npm install` and Start Command to `node server.js`).
3. Set Environment Variables:
   * `MONGODB_URI` = `mongodb+srv://...your-cluster-url...`
   * `JWT_SECRET` = `your-secure-production-random-string`
   * `PORT` = `5000`
