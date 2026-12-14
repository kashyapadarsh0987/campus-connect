const jwt = require('jsonwebtoken');
const User = require('../models/user');

// Verifies the JWT and loads the user fresh from the database, so a role
// change (for example student -> teacher) takes effect without a new login.
const requireAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided' });
  }

  let decoded;
  try {
    decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }

  const user = await User.findById(decoded.id).select('name email role');
  if (!user) {
    return res.status(401).json({ message: 'User no longer exists' });
  }

  req.user = { id: user._id.toString(), name: user.name, email: user.email, role: user.role };
  next();
};

// Use after requireAuth. Example: requireRole('teacher', 'admin')
const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'You do not have permission to do this' });
  }
  next();
};

module.exports = { requireAuth, requireRole };
