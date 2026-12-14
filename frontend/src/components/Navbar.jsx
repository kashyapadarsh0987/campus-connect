import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { clearSession, getToken, getUser, loginFor } from '../lib/auth';

const LINKS = {
  guest: [
    ['/doubts', 'Doubts'],
    ['/post-doubt', 'Ask Doubt'],
    ['/notes', 'Notes'],
    ['/placements', 'Placements']
  ],
  student: [
    ['/doubts', 'Doubts'],
    ['/post-doubt', 'Ask Doubt'],
    ['/notes', 'Notes'],
    ['/placements', 'Placements'],
    ['/classes', 'Classes'],
    ['/face-enroll', 'Face ID']
  ],
  teacher: [
    ['/teacher', 'Dashboard'],
    ['/doubts', 'Doubts'],
    ['/notes', 'Notes'],
    ['/placements', 'Placements']
  ],
  admin: [
    ['/admin', 'Dashboard'],
    ['/admin/users', 'Users'],
    ['/doubts', 'Doubts'],
    ['/notes', 'Notes'],
    ['/placements', 'Placements']
  ]
};

const BADGES = {
  teacher: 'bg-green-500 text-gray-900',
  admin: 'bg-yellow-500 text-gray-900'
};

function Navbar() {
  const navigate = useNavigate();
  useLocation(); // re-read the session on every page change
  const [, setVersion] = useState(0);

  // Re-render when someone signs in or out (see lib/auth.js)
  useEffect(() => {
    const refresh = () => setVersion((v) => v + 1);
    window.addEventListener('auth-change', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('auth-change', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const token = getToken();
  const user = getUser();
  const signedIn = Boolean(token && user);
  const links = LINKS[signedIn ? user.role : 'guest'] || LINKS.student;

  const handleLogout = () => {
    const role = user?.role;
    clearSession();
    navigate(loginFor(role));
  };

  return (
    <nav className="flex flex-wrap justify-between items-center gap-4 px-8 py-4 bg-gray-900 text-white shadow-md">
      <Link to="/" className="text-xl font-bold text-white hover:text-blue-400 transition">
        Campus Connect
      </Link>

      <div className="flex flex-wrap items-center gap-6">
        {links.map(([to, label]) => (
          <Link key={to} to={to} className="hover:text-blue-400 transition">{label}</Link>
        ))}

        {signedIn ? (
          <>
            <span className="text-gray-300 flex items-center gap-2">
              Hi, {user.name}
              {BADGES[user.role] && (
                <span className={`${BADGES[user.role]} text-xs font-bold px-2 py-0.5 rounded-full uppercase`}>
                  {user.role}
                </span>
              )}
            </span>
            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 px-4 py-1.5 rounded-md text-sm font-medium transition"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className="border border-gray-500 hover:border-blue-400 hover:text-blue-400 px-4 py-1.5 rounded-md text-sm font-medium transition"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="bg-blue-500 hover:bg-blue-600 px-4 py-1.5 rounded-md text-sm font-medium transition"
            >
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
