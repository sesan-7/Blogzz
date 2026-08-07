# 📝 Blogzz — A Premium MERN Stack Blog Application

[![React](https://img.shields.io/badge/React-19.0-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-20.x-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-8.x-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4.0-38B2AC?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?logo=vite&logoColor=white)](https://vite.dev/)

**Blogzz** is a modern, responsive, and feature-rich blogging web application built using the MERN stack (MongoDB, Express, React, and Node.js). It offers a smooth, intuitive experience for readers to discover articles and authors to publish, edit, and manage their posts in a secure dashboard environment.

---

## ✨ Features

###  Frontend & User Interface
- **Dynamic Homepage & Feeds:** Beautiful post listings categorized by topic, author, or search parameters.
- **Rich Text Editor:** Built-in rich content editor (`Editor.jsx`) supporting structured paragraphs, headers, blockquotes, and links.
- **Responsive Layout:** Adaptive design using Tailwind CSS v4, supporting mobile, tablet, and desktop viewports.
- **Search & Filter:** Find blogs quickly using a real-time keyword search bar and filterable category pages.
- **Secure Author Portals:** User authentication (sign-up/sign-in) guarding the dashboard, post creation, and profile editors.
- **Optimized UI Components:** Premium notifications/toasts, smooth loading animations, pagination, and clean error screens.

### Backend API & Security
- **JWT-Based Authentication:** Secure, stateless session management with sign-in and registration flows.
- **Role & Record Ownership:** Protected routes ensuring authors can only edit or delete their own posts.
- **Image File Uploads:** Configured local uploads with `multer` to handle cover images and profile pictures.
- **Data Seeding & Migration:** Quick-setup scripting (`seed.js`) to prepopulate database content with realistic profiles and posts.
- **Global Error Handling:** Clean middleware handling of unexpected errors and standard API response formats.

---

## Tech Stack

### Client (Frontend)
- **Framework:** React 19 (Functional components, custom hooks, and context API)
- **Build Tool:** Vite 8
- **Styling:** Tailwind CSS v4 & Lucide React (Icons)
- **Routing:** React Router Dom v7
- **HTTP Client:** Axios (API communications)

### Server (Backend)
- **Runtime:** Node.js (Express framework)
- **Database:** MongoDB via Mongoose ODM
- **Authentication:** JSON Web Token (JWT) & BcryptJS (Password hashing)
- **File Management:** Multer (Multi-part form processing)
- **Dev-utilities:** Nodemon (Hot-reload in development)

---

##  Project Structure

```text
blogApp/
├── client/                 # React Frontend (Vite)
│   ├── src/
│   │   ├── assets/         # Images, global media assets
│   │   ├── components/     # Reusable UI components (Editor, Navbar, Pagination, etc.)
│   │   ├── context/        # Auth Context provider & hooks
│   │   ├── layouts/        # Page layout templates (MainLayout)
│   │   ├── pages/          # Individual router pages (Home, Dashboard, CreatePost, etc.)
│   │   ├── services/       # Network API modules
│   │   └── App.jsx         # App router and routes definition
│   ├── package.json        # Frontend scripts and dependencies
│   ├── vite.config.js      # Vite compilation configuration
│   └── vercel.json         # Deployment directives (Vercel routes config)
│
├── server/                 # Express Backend (Node)
│   ├── config/             # DB and system connection settings
│   ├── controllers/        # Request controller actions
│   ├── data/               # Seed inputs and mock database fixtures
│   ├── middleware/         # Auth verify token & error handling middlewares
│   ├── models/             # Mongoose Schemas (User, Post)
│   ├── routes/             # API routes routing declarations
│   ├── uploads/            # Server static upload directory (created automatically)
│   ├── seed.js             # Populate MongoDB collections with starter data
│   ├── server.js           # Server start and configuration
│   └── package.json        # Backend scripts and dependencies
```

---

## Getting Started

### Prerequisites
Make sure you have the following installed on your machine:
- **Node.js** (v18.x or above recommended)
- **NPM** (v9.x or above)
- **MongoDB** (Local instance or MongoDB Atlas URI)

### Setup & Installation

#### 1. Clone the repository
```bash
git clone https://github.com/sesan-7/Blogzz.git
cd Blogzz
```

#### 2. Configure Backend Server
Navigate into the server folder, install dependencies, and set up your environment variables:
```bash
cd server
npm install
```

Create a `.env` file in the `server/` directory and populate it with your local configurations:
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_signing_secret_key
JWT_EXPIRES_IN=30d
```

#### 3. Database Seeding (Optional)
To quickly populate the database with dummy authors and posts to test features locally:
```bash
npm run seed
```

#### 4. Run Backend Dev Server
```bash
npm run dev
```
The server will boot on `http://localhost:5000`.

---

#### 5. Configure Frontend Client
Open a new terminal window, navigate to the client folder, and install dependencies:
```bash
cd client
npm install
```

Create a `.env` file in the `client/` directory to bind to your API endpoint:
```env
VITE_API_URL=http://localhost:5000/api
```

#### 6. Run Frontend Dev Server
```bash
npm run dev
```
The client app will launch on `http://localhost:5173`. Open this URL in your web browser to explore.

---

##  API Endpoints Reference

### Authentication (`/api/auth`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `POST` | `/api/auth/register` | Register a new author profile | ❌ |
| `POST` | `/api/auth/login` | Authenticate author & return token | ❌ |
| `GET` | `/api/auth/me` | Fetch authenticated profile details | `Bearer Token` |

### User Profiles (`/api/users`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `GET` | `/api/users/:id` | Get author bio and profile stats | ❌ |
| `PUT` | `/api/users/profile` | Update profile bio, name, or profile picture | `Bearer Token` |

### Posts Management (`/api/posts`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `GET` | `/api/posts` | Query and page all blog posts | ❌ |
| `GET` | `/api/posts/:id` | Fetch detailed post content | ❌ |
| `POST` | `/api/posts` | Publish a new article (supports upload) | `Bearer Token` |
| `PUT` | `/api/posts/:id` | Update an existing post (ownership checked) | `Bearer Token` |
| `DELETE` | `/api/posts/:id` | Remove a post (ownership checked) | `Bearer Token` |
| `GET` | `/api/posts/author/:id` | Get all posts authored by a user | ❌ |

---

## QA Automation & Testing

This project includes a comprehensive API test suite located in the [QA - Automation](file:///Users/senabadhysesan/Desktop/blogApp/QA%20-%20Automation) directory. 

*   **Automation Repository Link:** [Blogzz QA Automation on GitHub](https://github.com/sesan-7/Blogzz/tree/main/QA%20-%20Automation)
*   **Detailed QA Documentation:** Refer to the [QA README](file:///Users/senabadhysesan/Desktop/blogApp/QA%20-%20Automation/README.md) for test execution summaries, test plans, test cases, and bug logs.

### Quick Start: Run API Automation Tests
To execute the Postman test collections locally using Newman, run:
```bash
cd "QA - Automation/postman"
newman run collection/Blog_API.postman_collection.json \
  -e environment/Blog_API_Environment.json \
  -r cli,htmlextra \
  --reporter-htmlextra-export reports/newman-report.html
```

---

##  Deployment

### Backend (e.g. Render, Heroku)
- Set up Node environment variable `NODE_ENV=production`
- Configure Environment variables: `MONGODB_URI`, `JWT_SECRET`, and `JWT_EXPIRES_IN`.
- Use start command: `npm start`.

### Frontend (e.g. Vercel, Netlify)
- Deploy build commands pointing to the root `client` directory:
  - Build command: `npm run build`
  - Output directory: `dist`
- Configure `VITE_API_URL` environment variable pointing to your deployed backend API URL.

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).
