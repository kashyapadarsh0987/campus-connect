const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/user');
const Classroom = require('../models/classroom');
const AttendanceSession = require('../models/attendanceSession');
const FaceProfile = require('../models/faceProfile');
const { requireAuth, requireRole } = require('../middleware/auth');
const { normalizeEmail, emailMatcher, validateStaffAccount } = require('../utils/accounts');

const router = express.Router();
const ROLES = ['student', 'teacher', 'admin'];

router.use(requireAuth, requireRole('admin'));

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/admin/stats - numbers for the admin dashboard
router.get('/stats', async (req, res) => {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [roleCounts, classes, sessions, sessionsThisWeek, openSessions, faceProfiles, recentUsers] = await Promise.all([
    User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    Classroom.countDocuments(),
    AttendanceSession.countDocuments(),
    AttendanceSession.countDocuments({ startedAt: { $gte: weekAgo } }),
    AttendanceSession.countDocuments({ status: 'open' }),
    FaceProfile.countDocuments(),
    User.find().select('name email role createdAt').sort({ createdAt: -1 }).limit(5)
  ]);
  const users = { student: 0, teacher: 0, admin: 0 };
  roleCounts.forEach((r) => { users[r._id || 'student'] = r.count; });
  res.json({
    users,
    classes,
    sessions,
    sessionsThisWeek,
    openSessions,
    faceProfiles,
    recentUsers: recentUsers.map((u) => ({ id: u._id, name: u.name, email: u.email, role: u.role, createdAt: u.createdAt }))
  });
});

// POST /api/admin/users - create a teacher or admin account
// Body: { name, email, password, role: 'teacher' | 'admin' }
router.post('/users', async (req, res) => {
  const { name, email, password, role } = req.body || {};
  if (!['teacher', 'admin'].includes(role)) {
    return res.status(400).json({ message: 'Role must be teacher or admin. Students sign up themselves.' });
  }
  const problem = validateStaffAccount({ name, email, password });
  if (problem) {
    return res.status(400).json({ message: problem });
  }
  const cleanEmail = normalizeEmail(email);
  const existing = await User.findOne({ email: emailMatcher(cleanEmail) });
  if (existing) {
    return res.status(400).json({ message: 'An account with this email already exists. Change its role in the user list instead.' });
  }
  try {
    const user = await User.create({
      name: String(name).trim(),
      email: cleanEmail,
      password: await bcrypt.hash(password, 10),
      role,
      // The admin vouches for this address, so no email code is needed
      emailVerified: true
    });
    res.status(201).json({ id: user._id, name: user.name, email: user.email, role: user.role });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }
    throw error;
  }
});

// GET /api/admin/users?search=name-or-email
router.get('/users', async (req, res) => {
  const search = String(req.query.search || '').trim().slice(0, 100);
  const filter = search
    ? { $or: [{ name: new RegExp(escapeRegex(search), 'i') }, { email: new RegExp(escapeRegex(search), 'i') }] }
    : {};
  const users = await User.find(filter).select('name email role createdAt').sort({ createdAt: -1 }).limit(100);
  res.json(users.map((u) => ({ id: u._id, name: u.name, email: u.email, role: u.role })));
});

// PATCH /api/admin/users/:id/role  Body: { role: 'student' | 'teacher' | 'admin' }
router.patch('/users/:id/role', async (req, res) => {
  const { role } = req.body || {};
  if (!ROLES.includes(role)) {
    return res.status(400).json({ message: 'Role must be student, teacher or admin' });
  }
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: 'User not found' });
  }
  if (req.params.id === req.user.id && role !== 'admin') {
    return res.status(400).json({ message: 'You cannot remove your own admin role' });
  }
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { returnDocument: 'after' }).select('name email role');
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }
  res.json({ id: user._id, name: user.name, email: user.email, role: user.role });
});

module.exports = router;
