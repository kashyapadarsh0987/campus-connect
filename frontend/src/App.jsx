import { useEffect } from 'react';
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

const PUBLIC_PAGES = ['/', '/login', '/register', '/verify-email', '/forgot-password', '/reset-password'];

function Layout() {
  const location = useLocation();
  const loggedIn = Boolean(localStorage.getItem('token'));
  const isPublicPage = PUBLIC_PAGES.includes(location.pathname);

  // Bina login wale visitor ko andar ke pages nahi dikhenge
  if (!loggedIn && !isPublicPage) {
    return <Navigate to="/login" replace />;
  }

  return (
    <>
      {loggedIn ? <Navbar /> : <LandingHeader />}
      <Routes>
        <Route path="/" element={loggedIn ? <Dashboard /> : <Landing loggedIn={false} />} />
        <Route path="/login" element={<Login />} />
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
      </Routes>
    </>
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
      <Layout />
    </BrowserRouter>
  );
}

export default App;