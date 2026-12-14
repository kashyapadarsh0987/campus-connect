import { Link } from 'react-router-dom';
import LoginForm from '../components/LoginForm';

function AdminLogin() {
  return (
    <LoginForm portal="admin" title="Admin sign in" subtitle="Manage users, teachers and the whole campus">
      <p className="text-sm text-gray-500 mt-4 pt-4 border-t border-gray-100 text-center">
        <Link to="/login" className="text-blue-500 hover:underline">Student login</Link>
        {' · '}
        <Link to="/teacher/login" className="text-green-600 hover:underline">Teacher login</Link>
      </p>
    </LoginForm>
  );
}

export default AdminLogin;
