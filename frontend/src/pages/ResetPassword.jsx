import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import AuthLayout from '../components/AuthLayout';
import { isValidEmail } from '../utils/validators';

const inputClass =
  'w-full px-4 py-3 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition';

const passwordRules = [
  { label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { label: 'One uppercase letter', test: (p) => /[A-Z]/.test(p) },
  { label: 'One number', test: (p) => /[0-9]/.test(p) },
  { label: 'One special character (!@#$% etc.)', test: (p) => /[!@#$%^&*(),.?":{}|<>]/.test(p) },
];

function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState(location.state?.email || '');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState(
    location.state?.sent ? 'If this email is registered, a 6 digit code is on its way.' : ''
  );
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(location.state?.sent ? 60 : 0);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address (like name@example.com).');
      return;
    }
    if (!/^\d{6}$/.test(code)) {
      setError('Please enter the 6 digit code from your email.');
      return;
    }
    if (!passwordRules.every((rule) => rule.test(newPassword))) {
      setError('Your new password does not meet all the rules below.');
      return;
    }

    setLoading(true);
    try {
      await API.post('/auth/reset-password', { email: email.trim(), code, newPassword });
      navigate('/login', { state: { notice: 'Password updated. Please login with your new password.' } });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reset the password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setInfo('');

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address first.');
      return;
    }

    setResending(true);
    try {
      await API.post('/auth/forgot-password', { email: email.trim() });
      setInfo('If this email is registered, a new code is on its way.');
      setCooldown(60);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not resend the code. Please try again.');
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter the code we emailed you and choose a new password."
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
      {info && (
        <p className="bg-indigo-50 border border-indigo-200 text-indigo-700 text-sm p-3 rounded-lg mb-5">
          {info}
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

        <div>
          <label htmlFor="code" className="block text-sm font-medium text-slate-700 mb-1.5">
            Reset code
          </label>
          <input
            id="code"
            type="text"
            inputMode="numeric"
            placeholder="123456"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            autoComplete="one-time-code"
            className={`${inputClass} text-center text-2xl tracking-[0.5em] font-semibold`}
          />
          <p className="mt-2 text-xs text-slate-500">
            Check your Spam folder too. The code expires in 10 minutes.
          </p>
        </div>

        <div>
          <label htmlFor="newPassword" className="block text-sm font-medium text-slate-700 mb-1.5">
            New password
          </label>
          <div className="relative">
            <input
              id="newPassword"
              type={showPassword ? 'text' : 'password'}
              placeholder="Create a strong password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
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

          <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
            {passwordRules.map((rule) => {
              const ok = rule.test(newPassword);
              return (
                <li
                  key={rule.label}
                  className={`flex items-center gap-2 text-xs ${ok ? 'text-green-600' : 'text-slate-400'}`}
                >
                  <span
                    className={`h-4 w-4 rounded-full flex items-center justify-center ${
                      ok ? 'bg-green-100' : 'bg-slate-100'
                    }`}
                  >
                    {ok && (
                      <svg className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                        <path
                          fillRule="evenodd"
                          d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0L3.3 9.7a1 1 0 011.4-1.4l3.8 3.8 6.8-6.8a1 1 0 011.4 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </span>
                  {rule.label}
                </li>
              );
            })}
          </ul>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg shadow-sm transition"
        >
          {loading ? 'Updating...' : 'Update password'}
        </button>
      </form>

      <div className="mt-5 text-center text-sm text-slate-600">
        Did not get the code?{' '}
        <button
          type="button"
          onClick={handleResend}
          disabled={resending || cooldown > 0}
          className="font-semibold text-indigo-600 hover:underline disabled:text-slate-400 disabled:no-underline disabled:cursor-not-allowed"
        >
          {resending ? 'Sending...' : cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
        </button>
      </div>
    </AuthLayout>
  );
}

export default ResetPassword;