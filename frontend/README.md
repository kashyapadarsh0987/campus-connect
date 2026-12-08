# Campus Connect

A full-stack web platform where students can ask doubts, share notes, and explore placement opportunities, all in one place.

**Live Demo:** [campus-connect-zeta-five.vercel.app](https://campus-connect-zeta-five.vercel.app)
**Backend API:** [campus-connect-56l2.onrender.com](https://campus-connect-56l2.onrender.com)

---

## Features

- **User Authentication**: secure registration and login using JWT-based auth
- **Doubts & Answers**: post academic doubts, tag them by subject, and get answers from peers
- **Notes Sharing**: upload and browse study notes (with file/image support via Cloudinary)
- **Placements**: share and browse placement-related posts and opportunities
- **Protected Routes**: logged-in-only actions (posting, answering) with token-based authorization
- **Responsive UI**: clean, mobile-friendly design built with Tailwind CSS

## Tech Stack

**Frontend**
- React (Vite)
- Tailwind CSS
- Axios
- React Router

**Backend**
- Node.js + Express
- MongoDB with Mongoose
- JWT for authentication
- Cloudinary for file storage

**Deployment**
- Frontend: [Vercel](https://vercel.com)
- Backend: [Render](https://render.com)
- Database: MongoDB Atlas
- Uptime monitoring: UptimeRobot

## Architecture

```
campus-connect/
├── frontend/          # React + Vite app
│   └── src/
│       ├── api/       # Axios instance (env-based base URL)
│       ├── components/
│       ├── context/
│       └── pages/
└── backend/           # Express REST API
    ├── models/        # Mongoose schemas
    ├── routes/        # API route handlers
    └── server.js
```

The frontend and backend are deployed independently and communicate over REST APIs. Environment variables configure the API base URL, database connection, and secrets separately for local development and production.

## Running Locally

**Backend**
```bash
cd backend
npm install
# create a .env file with MONGO_URI, JWT_SECRET, CLOUDINARY_* keys
node server.js
```

**Frontend**
```bash
cd frontend
npm install
# create a .env file with VITE_API_URL=http://localhost:5000/api
npm run dev
```

## What I Learned

- Designing a REST API with authentication and authorization middleware
- Structuring a MERN app for independent frontend/backend deployment
- Managing environment-specific configuration (dev vs. production)
- Continuous deployment via GitHub integration with Render and Vercel
- Handling CORS, environment variables, and secrets across two hosting platforms
- Mitigating free-tier cold starts with an uptime monitor and a frontend wake-up ping

## Future Improvements

- Upvote/downvote system for answers
- Admin panel for content moderation
- AI-based auto-tagging for doubts
- Real-time notifications