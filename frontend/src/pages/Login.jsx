import { Link } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import LoginForm from '../components/LoginForm';

// Student login. Teachers and admins have their own login pages.
function Login() {
  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Login to continue to Campus Connect."
      footer={
        <>
          Don't have an account?{' '}
          <Link to="/register" className="font-semibold text-indigo-600 hover:underline">
            Create one
          </Link>
          <p className="mt-3">
            Staff?{' '}
            <Link to="/teacher/login" className="font-semibold text-teal-700 hover:underline">
              Teacher login
            </Link>
            {' · '}
            <Link to="/admin/login" className="font-semibold text-amber-700 hover:underline">
              Admin login
            </Link>
          </p>
        </>
      }
    >
      <LoginForm portal="student" />
    </AuthLayout>
  );
}

export default Login;
