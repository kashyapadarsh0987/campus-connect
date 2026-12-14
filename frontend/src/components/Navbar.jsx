import { Link, useNavigate } from 'react-router-dom';

function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav className="flex justify-between items-center px-8 py-4 bg-gray-900 text-white shadow-md">
      <Link to="/" className="text-xl font-bold text-white hover:text-blue-400 transition">
        Campus Connect
      </Link>

      <div className="flex items-center gap-6">
        <Link to="/doubts" className="hover:text-blue-400 transition">Doubts</Link>
        <Link to="/post-doubt" className="hover:text-blue-400 transition">Ask Doubt</Link>
        <Link to="/notes" className="hover:text-blue-400 transition">Notes</Link>
        <Link to="/placements" className="hover:text-blue-400 transition">Placements</Link>
        {token && <Link to="/classes" className="hover:text-blue-400 transition">Classes</Link>}
        {token && user?.role === 'student' && (
          <Link to="/face-enroll" className="hover:text-blue-400 transition">Face ID</Link>
        )}
        {token && user?.role === 'admin' && (
          <Link to="/admin/users" className="hover:text-blue-400 transition">Users</Link>
        )}

        {token ? (
          <>
            <span className="text-gray-300 flex items-center gap-2">
              Hi, {user?.name}
              {user?.role === 'teacher' && (
                <span className="bg-green-500 text-gray-900 text-xs font-bold px-2 py-0.5 rounded-full">
                  TEACHER
                </span>
              )}
              {user?.role === 'admin' && (
                <span className="bg-yellow-500 text-gray-900 text-xs font-bold px-2 py-0.5 rounded-full">
                  ADMIN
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