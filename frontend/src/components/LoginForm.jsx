import { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import API from '../api/axios';
import { isValidEmail } from '../utils/validators';
import { saveSession, homeFor } from '../lib/auth';

const inputClass =
  'w-full px-4 py-3 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition';

// The login form used by the student, teacher and admin login pages.
// `portal` tells the server which login page this is: it only accepts an
// account on the page for its own role, and says which page to use instead.
function LoginForm({ portal }) {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [rightLogin, setRightLogin] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const notice = location.state?.notice || '';

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setRightLogin('');

    if (!isValidEmail(formData.email)) {
      setError('Please enter a valid email address (like name@example.com).');
      return;
    }

    setLoading(true);
    try {
      const res = await API.post('/auth/login', { ...formData, portal });
      saveSession(res.data.token, res.data.user);
      navigate(homeFor(res.data.user.role));
    } catch (err) {
      const data = err.response?.data;

      // Email verify nahi hua: verify page par bhejo (backend naya code bhej chuka hai)
      if (data?.needsVerification) {
        navigate('/verify-email', {
          state: { email: data.email || formData.email.trim(), emailSent: true }
        });
        return;
      }

      setError(data?.message || 'Login failed. Please try again.');
      setRightLogin(data?.loginPath || '');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {notice && (
        <p className="bg-green-50 border border-green-200 text-green-700 text-sm p-3 rounded-lg mb-5">
          {notice}
        </p>
      )}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg mb-5">
          <p>{error}</p>
          {rightLogin && (
            <Link to={rightLogin} className="mt-1 inline-block font-semibold underline">
              Go to that login page
            </Link>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate autoComplete="off" className="space-y-5">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">
            Email
          </label>
          <input
            id="email"
            type="email"
            name="email"
            placeholder="name@example.com"
            value={formData.email}
            onChange={handleChange}
            autoComplete="off"
            required
            className={inputClass}
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="password" className="text-sm font-medium text-slate-700">
              Password
            </label>
            <Link to="/forgot-password" className="text-sm font-medium text-indigo-600 hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="new-password"
              required
              className={`${inputClass} pr-16`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-indigo-600 hover:text-indigo-700"
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg shadow-sm transition"
        >
          {loading ? 'Signing in...' : 'Login'}
        </button>
      </form>
    </>
  );
}

export default LoginForm;
