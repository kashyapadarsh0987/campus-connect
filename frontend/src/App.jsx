import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import API from './api/axios';
import { clearSession, getToken, getUser, saveUser, homeFor } from './lib/auth';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Doubts from './pages/Doubts';
import DoubtDetail from './pages/DoubtDetail';
import PostDoubt from './pages/PostDoubt';
import Notes from './pages/Notes';
import Placements from './pages/Placements';
import PostPlacement from './pages/PostPlacement';
import ProtectedRoute from './components/ProtectedRoute';
import FaceEnroll from './pages/FaceEnroll';
import Classes from './pages/Classes';
import TakeAttendance from './pages/TakeAttendance';
import AttendanceReport from './pages/AttendanceReport';
import ManageRoles from './pages/ManageRoles';
import TeacherLogin from './pages/TeacherLogin';
import AdminLogin from './pages/AdminLogin';
import TeacherDashboard from './pages/TeacherDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ClassStudents from './pages/ClassStudents';

const LOGIN_CARDS = [
  { to: '/login', title: 'Student', text: 'Doubts, notes, placements, classes and face ID', className: 'border-blue-200 hover:border-blue-500' },
  { to: '/teacher/login', title: 'Teacher', text: 'Classes, camera attendance and reports', className: 'border-green-200 hover:border-green-600' },
  { to: '/admin/login', title: 'Admin', text: 'Users, teachers, classes and moderation', className: 'border-yellow-200 hover:border-yellow-500' }
];

function Home() {
  const user = getToken() ? getUser() : null;
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-4">
      <h1 className="text-4xl font-bold text-gray-800 mb-4">Welcome to Campus Connect</h1>
      <p className="text-gray-600 max-w-md">
        Ask doubts, share notes, and help fellow students — all in one place.
      </p>
      {!user && (
        <div className="grid sm:grid-cols-3 gap-4 mt-10 w-full max-w-3xl">
          {LOGIN_CARDS.map((card) => (
            <Link key={card.to} to={card.to} className={`bg-white border-2 rounded-xl p-5 shadow-sm transition text-left ${card.className}`}>
              <p className="font-semibold text-gray-800">{card.title} login</p>
              <p className="text-sm text-gray-600 mt-1">{card.text}</p>
            </Link>
          ))}
        </div>
      )}
      {user && user.role !== 'student' && (
        <Link to={homeFor(user.role)} className="mt-8 bg-gray-900 hover:bg-gray-800 text-white px-5 py-2.5 rounded-md font-medium transition">
          Go to your dashboard
        </Link>
      )}
    </div>
  );
}

function App() {
  // Wake up the backend (Render free tier sleeps after inactivity)
  useEffect(() => {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    fetch(apiUrl.replace(/\/api$/, '/')).catch(() => {});

    // Refresh the saved user so a role change made by an admin shows up,
    // and sign out if the account no longer exists or the token expired.
    if (getToken()) {
      API.get('/auth/me')
        .then((res) => saveUser(res.data))
        .catch((err) => {
          if (err.response?.status === 401) clearSession();
        });
    }
  }, []);

  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/teacher/login" element={<TeacherLogin />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/register" element={<Register />} />
        <Route path="/doubts" element={<Doubts />} />
        <Route path="/doubts/:id" element={<DoubtDetail />} />
        <Route path="/post-doubt" element={<PostDoubt />} />
        <Route path="/notes" element={<Notes />} />
        <Route path="/placements" element={<Placements />} />
        <Route path="/post-placement" element={<PostPlacement />} />

        {/* Students */}
        <Route path="/classes" element={<ProtectedRoute roles={['student']}><Classes /></ProtectedRoute>} />
        <Route path="/face-enroll" element={<ProtectedRoute roles={['student']}><FaceEnroll /></ProtectedRoute>} />

        {/* Teachers (admins can open these too, to oversee any class) */}
        <Route path="/teacher" element={<ProtectedRoute roles={['teacher']}><TeacherDashboard /></ProtectedRoute>} />
        <Route path="/teacher/classes/:id" element={<ProtectedRoute roles={['teacher', 'admin']}><ClassStudents /></ProtectedRoute>} />
        <Route path="/classes/:id/attendance" element={<ProtectedRoute roles={['teacher', 'admin']}><TakeAttendance /></ProtectedRoute>} />
        <Route path="/classes/:id/report" element={<ProtectedRoute roles={['teacher', 'admin']}><AttendanceReport /></ProtectedRoute>} />

        {/* Admins */}
        <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><ManageRoles /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;