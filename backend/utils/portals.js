// Each role signs in through its own login page ("portal"). A student
// account cannot sign in on the teacher or admin page, and a teacher or
// admin account cannot sign in on the student page.
const PORTALS = {
  student: { role: 'student', label: 'student', path: '/login' },
  teacher: { role: 'teacher', label: 'teacher', path: '/teacher/login' },
  admin: { role: 'admin', label: 'admin', path: '/admin/login' }
};

// Returns null when the account may sign in on this portal, otherwise the
// message and the login page the account should use instead.
const checkPortal = (portalName, role) => {
  const portal = PORTALS[portalName];
  if (!portal) {
    return { status: 400, message: 'Unknown login page' };
  }
  if (portal.role === role) return null;
  const right = PORTALS[role] || PORTALS.student;
  return {
    status: 403,
    message: `This is a ${right.label} account, so it cannot sign in on the ${portal.label} login. Please use the ${right.label} login.`,
    loginPath: right.path
  };
};

module.exports = { PORTALS, checkPortal };
