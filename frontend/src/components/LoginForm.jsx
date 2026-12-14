import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api/axios';
import { saveSession, homeFor } from '../lib/auth';

const THEMES = {
  student: { ring: 'focus:ring-blue-500', button: 'bg-blue-500 hover:bg-blue-600', badge: 'bg-blue-100 text-blue-700' },
  teacher: { ring: 'focus:ring-green-500', button: 'bg-green-600 hover:bg-green-700', badge: 'bg-green-100 text-green-700' },
  admin: { ring: 'focus:ring-yellow-500', button: 'bg-gray-900 hover:bg-gray-800', badge: 'bg-yellow-100 text-yellow-800' }
};

// One login form used by the student, teacher and admin login pages. The
// server only accepts an account on the login page for its own role.
function LoginForm({ portal, title, subtitle, children }) {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [rightLogin, setRightLogin] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const theme = THEMES[portal];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setRightLogin('');
    setLoading(true);
    try {
      const res = await API.post('/auth/login', { ...formData, portal });
      saveSession(res.data.token, res.data.user);
      navigate(homeFor(res.data.user.role));
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
      setRightLogin(err.response?.data?.loginPath || '');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh] bg-gray-50 px-4">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-md">
        <div className="text-center mb-6">
          <span className={`inline-block text-xs font-bold uppercase tracking-wide px-3 py-1 rounded-full mb-3 ${theme.badge}`}>
            {portal} login
          </span>
          <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
          {subtitle && <p className="text-sm text-gray-600 mt-1">{subtitle}</p>}
        </div>
        {error && (
          <div className="bg-red-50 text-red-600 text-sm p-3 rounded-md mb-4">
            <p>{error}</p>
            {rightLogin && (
              <Link to={rightLogin} className="font-medium underline">Go to that login page</Link>
            )}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            name="email"
            placeholder="Email"
            autoComplete="username"
            value={formData.email}
            onChange={handleChange}
            required
            className={`w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 ${theme.ring}`}
          />
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder="Password"
              autoComplete="current-password"
              value={formData.password}
              onChange={handleChange}
              required
              className={`w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 ${theme.ring} pr-16`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-blue-500 font-medium"
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          <button
            type="submit"
            disabled={loading}
            className={`w-full text-white font-medium py-2.5 rounded-md transition disabled:opacity-60 ${theme.button}`}
          >
            {loading ? 'Signing in…' : 'Login'}
          </button>
        </form>
        {children}
      </div>
    </div>
  );
}

export default LoginForm;
