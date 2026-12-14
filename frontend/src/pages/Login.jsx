import { Link } from 'react-router-dom';
import LoginForm from '../components/LoginForm';

function Login() {
  return (
    <LoginForm portal="student" title="Welcome Back" subtitle="Sign in to your student account">
      <p className="text-sm text-gray-600 mt-4 text-center">
        Don't have an account?{' '}
        <Link to="/register" className="text-blue-500 hover:underline">Register</Link>
      </p>
      <p className="text-sm text-gray-500 mt-4 pt-4 border-t border-gray-100 text-center">
        Staff?{' '}
        <Link to="/teacher/login" className="text-green-600 hover:underline">Teacher login</Link>
        {' · '}
        <Link to="/admin/login" className="text-gray-800 hover:underline">Admin login</Link>
      </p>
    </LoginForm>
  );
}

export default Login;
