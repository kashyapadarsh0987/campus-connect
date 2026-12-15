# Campus Connect

A full-stack web platform where students can ask doubts, share notes, and explore placement opportunities, all in one place.

**Live Demo:** [campus-connect-zeta-five.vercel.app](https://campus-connect-zeta-five.vercel.app)

---

## Features

- **User Authentication**: secure registration and login using JWT-based auth
- **Doubts & Answers**: post academic doubts, tag them by subject, and get answers from peers
- **Notes Sharing**: upload and browse study notes (with file/image support via Cloudinary)
- **Placements**: share and browse placement-related posts and opportunities
- **Separate logins for students, teachers and admins**: each role has its own login page and dashboard (see below)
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
- AI-based auto-tagging for doubts
- Real-time notifications

## Logins and roles

Each role signs in on its own page and lands on its own dashboard:

| Role | Login page | Lands on | Gets there by |
|------|------------|----------|---------------|
| Student | `/login` | Home dashboard, Classes, Face ID | Signing up on `/register` and verifying the email code |
| Teacher | `/teacher/login` | `/teacher` dashboard | An admin creates the account, or changes a user's role |
| Admin | `/admin/login` | `/admin` dashboard | Another admin, or the command line (first admin) |

- An account can only sign in on the login page for its role. A student who tries the teacher or admin login is turned away (the server checks this, not just the page), and is pointed to the right login.
- Open sign-up only ever makes student accounts. Teacher and admin accounts are never self-registered.
- Forgot password works on every login page.
- Every teacher and admin API checks the account's current role in the database on each request, so typing a page address or calling the API directly does not get a student in.

**Teacher dashboard** (`/teacher`): totals for your classes, a warning for any attendance session still open, create a class and copy its join code, per-class student count, face-enrolled count, sessions and average attendance, buttons for Take attendance, Students (roster, face status, remove a student) and Report (with CSV download), recent sessions, and shortcuts to Notes and Doubts.

**Admin dashboard** (`/admin`): counts of students, teachers, admins, classes, sessions and face profiles, a form to create teacher or admin accounts, every class with its roster and report, the newest accounts, and **Users** (`/admin/users`) to search people, change roles and delete face data. Admins can also delete any doubt, answer, note or placement post.

### Creating the first admin

Open sign-up only makes students, so make the first admin from the command line. From the `backend` folder (works in PowerShell):

```
node scripts/createUser.js admin you@college.edu "Your Name"
```

It asks for the password twice without showing it (8 or more characters, with a capital letter, a number and a symbol, the same rule as student sign-up). Accounts made this way or on the admin dashboard need no email code. Then sign in at `/admin/login` and add teachers from the dashboard. You can also make an existing account an admin with `node scripts/setRole.js you@college.edu admin`.

## Face attendance

Teachers can take class attendance with a camera. Students enroll their face once (with consent), join a class with a code, and are marked present when the teacher's camera recognises them.

### How it works

1. **Roles.** Users can be `student`, `teacher` or `admin` (see Logins and roles above). An admin creates teacher accounts on the admin dashboard or changes roles on the **Users** page.
2. **Classes.** A teacher creates a class on the teacher dashboard and shares its join code. Students join with the code on their **Classes** page.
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
