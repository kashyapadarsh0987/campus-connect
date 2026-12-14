// Shared checks for creating accounts.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_STAFF_PASSWORD = 8;

const normalizeEmail = (email) => String(email || '').trim().toLowerCase();

// Returns an error message, or null when the details are usable.
const validateStaffAccount = ({ name, email, password }) => {
  if (!String(name || '').trim()) return 'Name is required';
  if (!EMAIL_PATTERN.test(normalizeEmail(email))) return 'A valid email is required';
  if (String(password || '').length < MIN_STAFF_PASSWORD) {
    return `Password must be at least ${MIN_STAFF_PASSWORD} characters`;
  }
  return null;
};

module.exports = { normalizeEmail, validateStaffAccount, MIN_STAFF_PASSWORD };
