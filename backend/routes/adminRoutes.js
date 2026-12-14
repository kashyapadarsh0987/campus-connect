const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/user');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();
const ROLES = ['student', 'teacher', 'admin'];

router.use(requireAuth, requireRole('admin'));

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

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
