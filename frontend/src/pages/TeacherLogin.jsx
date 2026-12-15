import { Link } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import LoginForm from '../components/LoginForm';

const points = [
  'Create classes and share join codes',
  'Take attendance with the camera',
  'Download attendance reports',
];

function TeacherLogin() {
  return (
    <AuthLayout
      heading={<>Teacher sign in</>}
      tagline="Everything for your classes in one dashboard."
      points={points}
      title="Teacher login"
      subtitle="Sign in with the teacher account your college admin gave you."
      footer={
        <>
          <Link to="/login" className="font-semibold text-indigo-600 hover:underline">
            Student login
          </Link>
          {' · '}
          <Link to="/admin/login" className="font-semibold text-amber-700 hover:underline">
            Admin login
          </Link>
        </>
      }
    >
      <LoginForm portal="teacher" />
    </AuthLayout>
  );
}

export default TeacherLogin;
