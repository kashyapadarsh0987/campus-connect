import { Link } from 'react-router-dom';
import LoginForm from '../components/LoginForm';

function TeacherLogin() {
  return (
    <LoginForm portal="teacher" title="Teacher sign in" subtitle="Manage your classes, attendance and reports">
      <p className="text-sm text-gray-500 mt-4 text-center">
        Teacher accounts are created by your college admin. If you don't have one, ask them.
      </p>
      <p className="text-sm text-gray-500 mt-4 pt-4 border-t border-gray-100 text-center">
        <Link to="/login" className="text-blue-500 hover:underline">Student login</Link>
        {' · '}
        <Link to="/admin/login" className="text-gray-800 hover:underline">Admin login</Link>
      </p>
    </LoginForm>
  );
}

export default TeacherLogin;
