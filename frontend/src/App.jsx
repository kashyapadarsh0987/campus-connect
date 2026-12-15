import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import LandingHeader from './components/LandingHeader';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyEmail from './pages/VerifyEmail';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Doubts from './pages/Doubts';
import DoubtDetail from './pages/DoubtDetail';
import PostDoubt from './pages/PostDoubt';
import Notes from './pages/Notes';
import Placements from './pages/Placements';
import PostPlacement from './pages/PostPlacement';
import LostFound from './pages/LostFound';
import PostLostFound from './pages/PostLostFound';
import TeacherLogin from './pages/TeacherLogin';
import AdminLogin from './pages/AdminLogin';
import TeacherDashboard from './pages/TeacherDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ClassStudents from './pages/ClassStudents';
import Classes from './pages/Classes';
import FaceEnroll from './pages/FaceEnroll';
import TakeAttendance from './pages/TakeAttendance';
import AttendanceReport from './pages/AttendanceReport';
import ManageRoles from './pages/ManageRoles';
import ProtectedRoute from './components/ProtectedRoute';
import API from './api/axios';
import { clearSession, getToken, getUser, saveUser, homeFor } from './lib/auth';

const PUBLIC_PAGES = [
  '/',
  '/login',
  '/teacher/login',
  '/admin/login',
  '/register',
  '/verify-email',
  '/forgot-password',
  '/reset-password'
];

// Signed-out visitors are sent to the login page that fits the page they asked for
const loginPageFor = (path) => {
  if (path.startsWith('/teacher')) return '/teacher/login';
  if (path.startsWith('/admin')) return '/admin/login';
  return '/login';
};

function Layout() {
  const location = useLocation();
  const [, setAuthVersion] = useState(0);

  // Re-render when someone signs in or out (see lib/auth.js)
  useEffect(() => {
    const refresh = () => setAuthVersion((v) => v + 1);
    window.addEventListener('auth-change', refresh);
    return () => window.removeEventListener('auth-change', refresh);
  }, []);
  const loggedIn = Boolean(getToken());
  const role = getUser()?.role;
  const isPublicPage = PUBLIC_PAGES.includes(location.pathname);

  // Bina login wale visitor ko andar ke pages nahi dikhenge
  if (!loggedIn && !isPublicPage) {
    return <Navigate to={loginPageFor(location.pathname)} replace />;
  }

  // Teachers and admins start on their own dashboards
  const home = !loggedIn ? (
    <Landing loggedIn={false} />
  ) : role === 'teacher' || role === 'admin' ? (
    <Navigate to={homeFor(role)} replace />
  ) : (
    <Dashboard />
  );

  return (
    <>
      {loggedIn ? <Navbar /> : <LandingHeader />}
      <Routes>
        <Route path="/" element={home} />
        <Route path="/login" element={<Login />} />
        <Route path="/teacher/login" element={<TeacherLogin />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/doubts" element={<Doubts />} />
        <Route path="/doubts/:id" element={<DoubtDetail />} />
        <Route path="/post-doubt" element={<PostDoubt />} />
        <Route path="/notes" element={<Notes />} />
        <Route path="/placements" element={<Placements />} />
        <Route path="/post-placement" element={<PostPlacement />} />
        <Route path="/lost-found" element={<LostFound />} />
        <Route path="/lost-found/new" element={<PostLostFound />} />

        {/* Students */}
        <Route path="/classes" element={<ProtectedRoute roles={['student']}><Classes /></ProtectedRoute>} />
        <Route path="/face-enroll" element={<ProtectedRoute roles={['student']}><FaceEnroll /></ProtectedRoute>} />

        {/* Teachers (admins can open the class pages too, to oversee any class) */}
        <Route path="/teacher" element={<ProtectedRoute roles={['teacher']}><TeacherDashboard /></ProtectedRoute>} />
        <Route path="/teacher/classes/:id" element={<ProtectedRoute roles={['teacher', 'admin']}><ClassStudents /></ProtectedRoute>} />
        <Route path="/classes/:id/attendance" element={<ProtectedRoute roles={['teacher', 'admin']}><TakeAttendance /></ProtectedRoute>} />
        <Route path="/classes/:id/report" element={<ProtectedRoute roles={['teacher', 'admin']}><AttendanceReport /></ProtectedRoute>} />

        {/* Admins */}
        <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><ManageRoles /></ProtectedRoute>} />
      </Routes>
    </>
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
      <Layout />
    </BrowserRouter>
  );
}

export default App;