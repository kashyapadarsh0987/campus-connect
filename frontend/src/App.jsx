import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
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

function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-4">
      <h1 className="text-4xl font-bold text-gray-800 mb-4">Welcome to Campus Connect</h1>
      <p className="text-gray-600 max-w-md">
        Ask doubts, share notes, and help fellow students — all in one place.
      </p>
    </div>
  );
}

function App() {
  // Wake up the backend (Render free tier sleeps after inactivity)
  useEffect(() => {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    fetch(apiUrl.replace(/\/api$/, '/')).catch(() => {});
  }, []);

  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/doubts" element={<Doubts />} />
        <Route path="/doubts/:id" element={<DoubtDetail />} />
        <Route path="/post-doubt" element={<PostDoubt />} />
        <Route path="/notes" element={<Notes />} />
        <Route path="/placements" element={<Placements />} />
        <Route path="/post-placement" element={<PostPlacement />} />
        <Route path="/classes" element={<ProtectedRoute><Classes /></ProtectedRoute>} />
        <Route path="/classes/:id/attendance" element={<ProtectedRoute><TakeAttendance /></ProtectedRoute>} />
        <Route path="/classes/:id/report" element={<ProtectedRoute><AttendanceReport /></ProtectedRoute>} />
        <Route path="/face-enroll" element={<ProtectedRoute><FaceEnroll /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute><ManageRoles /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;