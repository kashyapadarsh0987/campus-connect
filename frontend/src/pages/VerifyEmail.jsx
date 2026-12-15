import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import AuthLayout from '../components/AuthLayout';

const inputClass =
  'w-full px-4 py-3 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition';

function VerifyEmail() {
  const location = useLocation();
  const navigate = useNavigate();

  const email = location.state?.email || '';
  const emailSent = location.state?.emailSent !== false;

  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState(
    location.state?.info ||
      (emailSent ? '' : 'We could not send the code automatically. Tap "Resend code" below.')
  );
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(emailSent && !location.state?.info ? 60 : 0);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!/^\d{6}$/.test(code)) {
      setError('Please enter the 6 digit code from your email.');
      return;
    }

    setLoading(true);
    try {
      const res = await API.post('/auth/verify-email', { email, code });

      if (res.data.alreadyVerified) {
        navigate('/login', { state: { notice: 'Your email is already verified. Please login.' } });
        return;
      }

      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setInfo('');
    setResending(true);
    try {
      await API.post('/auth/resend-verification', { email });
      setInfo('A new code has been sent. It may take a minute to arrive.');
      setCooldown(60);
    } catch (err) {
      const data = err.response?.data;
      if (data?.retryAfter) setCooldown(data.retryAfter);
      setError(data?.message || 'Could not resend the code. Please try again.');
    } finally {
      setResending(false);
    }
  };

  if (!email) {
    return (
      <AuthLayout
        title="Verify your email"
        footer={
          <Link to="/login" className="font-semibold text-indigo-600 hover:underline">
            Back to login
          </Link>
        }
      >
        <p className="text-slate-600">
          We could not find which email to verify. Please login or register again and we will
          send you a new code.
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Verify your email"
      subtitle={`We sent a 6 digit code to ${email}.`}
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
          <label htmlFor="code" className="block text-sm font-medium text-slate-700 mb-1.5">
            Verification code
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
            Can not find it? Check your Spam folder. The code expires in 10 minutes.
          </p>
        </div>

        <button
          type="submit"
          disabled={loading || code.length !== 6}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg shadow-sm transition"
        >
          {loading ? 'Verifying...' : 'Verify email'}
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

export default VerifyEmail;