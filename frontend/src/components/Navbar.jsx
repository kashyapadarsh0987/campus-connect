import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { clearSession, homeFor, loginFor } from '../lib/auth';

const SHARED_LINKS = [
  { to: '/doubts', label: 'Doubts' },
  { to: '/notes', label: 'Notes' },
  { to: '/placements', label: 'Placements' },
  { to: '/lost-found', label: 'Lost & Found' },
];

// Each role sees the links for its own side of the app
const LINKS_BY_ROLE = {
  student: [
    { to: '/', label: 'Home', end: true },
    ...SHARED_LINKS,
    { to: '/classes', label: 'Classes' },
    { to: '/face-enroll', label: 'Face ID' },
  ],
  teacher: [{ to: '/teacher', label: 'Dashboard', end: true }, ...SHARED_LINKS],
  admin: [
    { to: '/admin', label: 'Dashboard', end: true },
    { to: '/admin/users', label: 'Users' },
    ...SHARED_LINKS,
  ],
};

const linkClass = ({ isActive }) =>
  `px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition ${
    isActive
      ? 'bg-indigo-50 text-indigo-700'
      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
  }`;

// Do not crash if the saved user JSON is broken
function readUser() {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
}

// Label and colours for each role, so everyone can see who is signed in
const ROLE_STYLES = {
  student: { label: 'Student', className: 'bg-indigo-100 text-indigo-700' },
  teacher: { label: 'Teacher', className: 'bg-teal-100 text-teal-800' },
  admin: { label: 'Admin', className: 'bg-amber-100 text-amber-800' },
};

function RoleBadge({ role, className = '' }) {
  const style = ROLE_STYLES[role] || ROLE_STYLES.student;
  return (
    <span
      className={`shrink-0 text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full ${style.className} ${className}`}
    >
      {style.label}
    </span>
  );
}

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem('token');
  const user = readUser();

  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  // Close both menus whenever the page changes
  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  // Close the profile dropdown when clicking outside it
  useEffect(() => {
    const onClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const handleLogout = () => {
    const role = user?.role;
    clearSession();
    navigate(loginFor(role));
  };

  if (!token) return null;

  const initial = (user?.name || '?').trim().charAt(0).toUpperCase();
  const role = user?.role || 'student';
  const links = LINKS_BY_ROLE[role] || LINKS_BY_ROLE.student;
  const isStaff = role === 'teacher' || role === 'admin';

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo + desktop links */}
        <div className="flex items-center gap-6">
          <Link to={homeFor(role)} className="flex items-center gap-2">
            <span className="h-9 w-9 rounded-lg bg-indigo-600 text-white font-bold flex items-center justify-center">
              C
            </span>
            <span className="text-lg font-bold text-slate-900">Campus Connect</span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
                {l.label}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {!isStaff && (
            <Link
              to="/post-doubt"
              className="hidden sm:inline-flex px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold shadow-sm hover:bg-indigo-700 transition"
            >
              Ask Doubt
            </Link>
          )}

          {/* Avatar dropdown */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileOpen(!profileOpen)}
              aria-label="Open profile menu"
              aria-expanded={profileOpen}
              className="flex items-center gap-2 rounded-full pl-1 pr-2 py-1 hover:bg-slate-100 transition"
            >
              <span className="h-9 w-9 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center">
                {initial}
              </span>
              <RoleBadge role={role} className="hidden sm:inline-block" />
              <svg className="h-4 w-4 text-slate-500" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M5.3 7.3a1 1 0 011.4 0L10 10.6l3.3-3.3a1 1 0 111.4 1.4l-4 4a1 1 0 01-1.4 0l-4-4a1 1 0 010-1.4z"
                  clipRule="evenodd"
                />
              </svg>
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-xl bg-white border border-slate-200 shadow-lg overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100">
                  <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <span className="truncate">{user?.name || 'User'}</span>
                    <RoleBadge role={role} />
                  </p>
                  {user?.email && (
                    <p className="mt-0.5 text-xs text-slate-500 truncate">{user.email}</p>
                  )}
                  <p className="mt-2 text-xs text-slate-500">
                    Signed in as{' '}
                    <span className="font-semibold text-slate-700">
                      {(ROLE_STYLES[role] || ROLE_STYLES.student).label}
                    </span>
                  </p>
                </div>
                {isStaff && (
                  <Link
                    to={homeFor(role)}
                    className="block px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
                  >
                    {role === 'admin' ? 'Admin dashboard' : 'Teacher dashboard'}
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 transition"
                >
                  Logout
                </button>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 transition"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu panel */}
      {menuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-6 py-4 space-y-1">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
          {!isStaff && (
            <Link
              to="/post-doubt"
              className="block mt-3 text-center px-4 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition sm:hidden"
            >
              Ask Doubt
            </Link>
          )}
        </div>
      )}
    </header>
  );
}

export default Navbar;