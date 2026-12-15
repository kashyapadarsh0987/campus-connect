import { Link } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import LoginForm from '../components/LoginForm';

const points = [
  'Add teachers and other admins',
  'Change roles and manage users',
  'See every class and moderate posts',
];

function AdminLogin() {
  return (
    <AuthLayout
      heading={<>Admin sign in</>}
      tagline="Run Campus Connect for your whole college."
      points={points}
      title="Admin login"
      subtitle="For college administrators only."
      footer={
        <>
          <Link to="/login" className="font-semibold text-indigo-600 hover:underline">
            Student login
          </Link>
          {' · '}
          <Link to="/teacher/login" className="font-semibold text-teal-700 hover:underline">
            Teacher login
          </Link>
        </>
      }
    >
      <LoginForm portal="admin" />
    </AuthLayout>
  );
}

export default AdminLogin;
