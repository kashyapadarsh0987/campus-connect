import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import AuthLayout from '../components/AuthLayout';
import { isValidEmail } from '../utils/validators';

const inputClass =
  'w-full px-4 py-3 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition';

function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const value = email.trim();
    if (!isValidEmail(value)) {
      setError('Please enter a valid email address (like name@example.com).');
      return;
    }

    setLoading(true);
    try {
      await API.post('/auth/forgot-password', { email: value });
      navigate('/reset-password', { state: { email: value, sent: true } });
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter your email and we will send you a code to reset it."
      footer={
        <Link to="/login" className="font-semibold text-indigo-600 hover:underline">
          Back to login
        </Link>
      }
    >
      {error && (
        <p className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg mb-5">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} noValidate autoComplete="off" className="space-y-5">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">
            Email
          </label>
          <input
            id="email"
            type="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="off"
            required
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg shadow-sm transition"
        >
          {loading ? 'Sending code...' : 'Send reset code'}
        </button>
      </form>
    </AuthLayout>
  );
}

export default ForgotPassword;