# Campus Connect

A full-stack web platform where students can ask doubts, share notes, and explore placement opportunities, all in one place.

**Live Demo:** [campus-connect-zeta-five.vercel.app](https://campus-connect-zeta-five.vercel.app)

---

## Features

- **User Authentication**: secure registration and login using JWT-based auth
- **Doubts & Answers**: post academic doubts, tag them by subject, and get answers from peers
- **Notes Sharing**: upload and browse study notes (with file/image support via Cloudinary)
- **Placements**: share and browse placement-related posts and opportunities
- **Face attendance**: teachers take class attendance by recognising enrolled students on camera (see below)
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

## Face attendance

Teachers can take class attendance with a camera. Students enroll their face once (with consent), join a class with a code, and are marked present when the teacher's camera recognises them.

### How it works

1. **Roles.** Users can be `student`, `teacher` or `admin`. An admin changes roles on the **Users** page, or from the command line: `cd backend && node scripts/setRole.js someone@college.edu teacher`. After a role change, the person logs out and back in.
2. **Classes.** A teacher creates a class on the **Classes** page and shares its join code. Students join with the code.
3. **Enrollment.** On **Face ID**, a student reads what is stored, ticks the consent box and captures 3 samples. The browser turns each sample into 128 numbers (a face descriptor) with [face-api](https://github.com/vladmandic/face-api). Only these numbers are sent and stored; no photo is uploaded. The server refuses samples that look like different people, and refuses a face that is already enrolled on another account.
4. **Taking attendance.** The teacher opens **Take attendance**, starts a session and turns on the camera. Faces are detected in the browser, their descriptors are sent to the server, and the server compares them only with students of that class. A student is marked present once recognised and, by default, after a blink is seen.
5. **Corrections.** The teacher can tick or untick any student by hand (shown as "By hand" in the report), discard a session started by mistake, and finish the session.
6. **Reports.** The **Report** page shows each student's attendance per session and overall percentage, and downloads as CSV. Students see their own percentage per class on **Classes**.

### Privacy

- Consent is required before enrollment, and the consent time and version are stored.
- Students can delete their face data at any time from **Face ID**; admins can delete it from **Users**.
- Stored face descriptors are never sent back to any browser. Only the teacher of a class (or an admin) can run recognition against that class's students.
- Face descriptors are biometric data. Tell students how long you keep them, and delete them when a student leaves.

### Setup

- Frontend: `npm install` adds `@vladmandic/face-api`. `npm run dev` and `npm run build` copy its model files (about 12 MB) into `public/models` automatically. To host the models elsewhere, set `VITE_FACE_MODEL_URL`.
- Backend (optional env vars): `FACE_MATCH_THRESHOLD` (default `0.5`; lower is stricter) and `REPORT_TIMEZONE` for CSV dates (default `Asia/Kolkata`).
- The camera only works over HTTPS (or on localhost).
- Run the backend unit tests with `cd backend && npm test`.

### Limits

- The blink check stops a printed photo, but not a video of the student played on a phone or a screen. There is no depth or infrared check, so compare "Marked present" with a headcount of the room.
- Enrollment is self-service. For stronger protection, have students enroll in front of the teacher.
- A laptop webcam recognises faces reliably up to a few metres. For a large room, have students come up to the camera a few at a time, or use a better camera.
- Recognition can be less accurate in poor light, with masks, or for students whose appearance has changed a lot since enrolling (they can enroll again).
