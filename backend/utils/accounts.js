// Shared checks for creating teacher and admin accounts. The password rules
// match the ones students get on the Register page.
const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

const normalizeEmail = (email) => String(email || '').trim().toLowerCase();

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Matches an email whatever its capital letters, like the login does
const emailMatcher = (email) => new RegExp(`^${escapeRegex(normalizeEmail(email))}$`, 'i');

const passwordProblem = (password) => {
  if (password.length < 8) return 'Password must be at least 8 characters';
  if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter';
  if (!/[0-9]/.test(password)) return 'Password must contain at least one number';
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    return 'Password must contain at least one special character (!@#$% etc.)';
  }
  return null;
};

// Returns an error message, or null when the details are usable.
const validateStaffAccount = ({ name, email, password }) => {
  if (typeof name !== 'string' || name.trim().length < 2) return 'Please enter their full name';
  if (!EMAIL_REGEX.test(normalizeEmail(email))) return 'Please enter a valid email address';
  if (typeof password !== 'string') return 'Password is required';
  return passwordProblem(password);
};

module.exports = { normalizeEmail, emailMatcher, validateStaffAccount };
