import { Navigate } from 'react-router-dom';
import { getToken, getUser, homeFor, loginFor } from '../lib/auth';

// Shows the page only to signed-in users. With `roles`, only those roles may
// see it: someone signed out goes to the login page of the first role listed,
// and someone with another role goes back to their own dashboard.
// This only guides the browser; the API checks the role on every request.
function ProtectedRoute({ children, roles }) {
  const token = getToken();
  const user = getUser();

  if (!token || !user) {
    return <Navigate to={loginFor(roles?.[0])} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={homeFor(user.role)} replace />;
  }

  return children;
}

export default ProtectedRoute;
