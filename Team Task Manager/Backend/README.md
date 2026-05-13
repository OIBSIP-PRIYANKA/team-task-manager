# Team Task Manager — Backend API

Full-stack backend for the Team Task Manager app. Built with Node.js, Express, MongoDB, and JWT authentication.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB + Mongoose
- **Auth:** JWT + bcryptjs
- **CORS:** Configured for React frontend

## Folder Structure

```
backend/
├── config/
│   └── db.js                  # MongoDB connection
├── controllers/
│   ├── authController.js      # Signup, login, user queries
│   ├── projectController.js   # Project CRUD
│   └── taskController.js      # Task CRUD + status + dashboard
├── middleware/
│   ├── auth.js                # JWT protect + role authorize
│   └── errorHandler.js        # Global error + 404 handler
├── models/
│   ├── User.js
│   ├── Project.js
│   └── Task.js
├── routes/
│   ├── auth.js
│   ├── projects.js
│   └── tasks.js
├── .env.example
├── API_REFERENCE.md           # Postman-ready API examples
├── server.js
└── package.json
```

## Quick Start

### 1. Install dependencies
```bash
cd backend
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Then edit .env with your actual MongoDB URI and JWT secret
```

### 3. Run development server
```bash
npm run dev
```

Server starts at `http://localhost:5000`

## Environment Variables

| Variable | Description | Example |
|---|---|---|
| `PORT` | Server port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb+srv://...` |
| `JWT_SECRET` | Secret key for signing JWTs | `your-secret-key` |
| `JWT_EXPIRES_IN` | Token expiry duration | `7d` |
| `CLIENT_URL` | React frontend URL for CORS | `http://localhost:3000` |
| `NODE_ENV` | Environment | `development` |

## API Endpoints

| Method | Route | Access | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login and get token |
| GET | `/api/auth/me` | Auth | Get current user |
| GET | `/api/auth/users` | Admin | Get all users |
| GET | `/api/projects` | Auth | List projects |
| POST | `/api/projects` | Admin | Create project |
| PUT | `/api/projects/:id` | Admin | Update project |
| DELETE | `/api/projects/:id` | Admin | Delete project (+ tasks) |
| GET | `/api/tasks` | Auth | List tasks (filtered by role) |
| GET | `/api/tasks/dashboard` | Auth | Dashboard stats |
| POST | `/api/tasks` | Admin | Create task |
| PUT | `/api/tasks/:id` | Admin | Update task |
| DELETE | `/api/tasks/:id` | Admin | Delete task |
| PATCH | `/api/tasks/:id/status` | Auth | Update task status |

## Connecting to React Frontend (Axios)

```javascript
// src/api/axios.js
import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000/api",
});

// Attach JWT to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export default api;
```
## Note

MongoDB integration is configured, and the application currently uses local/mock data for demonstration purposes.

## Deploy to Railway

1. Push code to GitHub
2. Create new Railway project → Deploy from GitHub repo
3. Add environment variables in Railway dashboard
4. Railway auto-detects Node.js and runs `npm start`
5. Set `CLIENT_URL` to your deployed frontend URL

See `API_REFERENCE.md` for full Postman testing examples.
