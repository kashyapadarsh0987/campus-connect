const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const { requireAuth } = require('../middleware/auth');
const { checkPortal } = require('../utils/portals');
const { normalizeEmail } = require('../utils/accounts');

const router = express.Router();

// REGISTER - open sign-up is for students only. Teacher and admin accounts
// are created by an admin (Admin dashboard or scripts/createUser.js).
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user (always a student, whatever the request says)
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role: 'student'
    });

    await newUser.save();

    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// LOGIN
// Body: { email, password, portal } where portal is 'student' (default),
// 'teacher' or 'admin'. Each role can only sign in through its own portal.
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const portal = req.body?.portal || 'student';

    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Check if user exists (accounts made by an admin are stored in lower case)
    let user = await User.findOne({ email });
    if (!user && normalizeEmail(email) !== email) {
      user = await User.findOne({ email: normalizeEmail(email) });
    }
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Make sure this account is signing in on its own login page
    const portalError = checkPortal(portal, user.role);
    if (portalError) {
      return res.status(portalError.status).json({
        message: portalError.message,
        loginPath: portalError.loginPath
      });
    }

    // Create JWT token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET /api/auth/me - the signed-in user, read fresh from the database so the
// app picks up a role change without a new login
router.get('/me', requireAuth, (req, res) => {
  res.json(req.user);
});

module.exports = router;
