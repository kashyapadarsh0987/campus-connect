const express = require('express');
const crypto = require('crypto');
const mongoose = require('mongoose');
const Classroom = require('../models/classroom');
const AttendanceSession = require('../models/attendanceSession');
const FaceProfile = require('../models/faceProfile');
const { requireAuth, requireRole } = require('../middleware/auth');
const { loadClassForTeacher } = require('../utils/classAccess');
const { buildReport, reportToCsv } = require('../utils/attendanceReport');

const router = express.Router();

// No 0/O or 1/I so codes are easy to read out in class.
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const makeJoinCode = () =>
  Array.from(crypto.randomBytes(6), (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join('');

const classSummary = (c) => ({
  id: c._id,
  name: c.name,
  subject: c.subject,
  teacher: c.teacher && c.teacher.name ? { id: c.teacher._id, name: c.teacher.name } : c.teacher,
  studentCount: c.students.length,
  createdAt: c.createdAt
});

// POST /api/classes - a teacher creates a class
router.post('/', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const name = (req.body?.name || '').trim();
  const subject = (req.body?.subject || '').trim();
  if (!name) {
    return res.status(400).json({ message: 'Class name is required' });
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const classroom = await Classroom.create({
        name,
        subject,
        teacher: req.user.id,
        joinCode: makeJoinCode()
      });
      return res.status(201).json({ ...classSummary(classroom), joinCode: classroom.joinCode });
    } catch (error) {
      if (error.code !== 11000) throw error; // retry only on a join code clash
    }
  }
  res.status(500).json({ message: 'Could not create a join code, please try again' });
});

// GET /api/classes - teachers see classes they teach (admins see all),
// students see classes they joined with their own attendance figures
router.get('/', requireAuth, async (req, res) => {
  if (req.user.role === 'teacher' || req.user.role === 'admin') {
    const filter = req.user.role === 'admin' ? {} : { teacher: req.user.id };
    const classes = await Classroom.find(filter).populate('teacher', 'name').sort({ createdAt: -1 });
    return res.json(classes.map((c) => ({ ...classSummary(c), joinCode: c.joinCode })));
  }

  const classes = await Classroom.find({ students: req.user.id }).populate('teacher', 'name').sort({ createdAt: -1 });
  const studentId = new mongoose.Types.ObjectId(req.user.id);
  const stats = await AttendanceSession.aggregate([
    { $match: { classroom: { $in: classes.map((c) => c._id) } } },
    {
      $group: {
        _id: '$classroom',
        total: { $sum: 1 },
        present: { $sum: { $cond: [{ $in: [studentId, '$records.student'] }, 1, 0] } }
      }
    }
  ]);
  const statsByClass = new Map(stats.map((s) => [s._id.toString(), s]));

  res.json(classes.map((c) => {
    const s = statsByClass.get(c._id.toString()) || { total: 0, present: 0 };
    return {
      ...classSummary(c),
      myAttendance: {
        present: s.present,
        total: s.total,
        percentage: s.total ? Math.round((s.present / s.total) * 1000) / 10 : null
      }
    };
  }));
});

// POST /api/classes/join - a student joins a class with its code
router.post('/join', requireAuth, requireRole('student'), async (req, res) => {
  const joinCode = String(req.body?.joinCode || '').trim().toUpperCase();
  if (!joinCode) {
    return res.status(400).json({ message: 'Join code is required' });
  }
  const classroom = await Classroom.findOneAndUpdate(
    { joinCode },
    { $addToSet: { students: req.user.id } },
    { returnDocument: 'after' }
  ).populate('teacher', 'name');
  if (!classroom) {
    return res.status(404).json({ message: 'No class found with that code' });
  }
  res.json({ message: `You joined ${classroom.name}`, class: classSummary(classroom) });
});

// GET /api/classes/:id - class details and roster, for its teacher
router.get('/:id', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const classroom = await loadClassForTeacher(req, res, req.params.id);
  if (!classroom) return;
  await classroom.populate('students', 'name email');

  const enrolled = await FaceProfile.find({ student: { $in: classroom.students.map((s) => s._id) } }).select('student');
  const enrolledIds = new Set(enrolled.map((p) => p.student.toString()));

  res.json({
    ...classSummary(classroom),
    joinCode: classroom.joinCode,
    students: classroom.students.map((s) => ({
      id: s._id,
      name: s.name,
      email: s.email,
      faceEnrolled: enrolledIds.has(s._id.toString())
    }))
  });
});

// DELETE /api/classes/:id/students/:studentId - teacher removes a student
router.delete('/:id/students/:studentId', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const classroom = await loadClassForTeacher(req, res, req.params.id);
  if (!classroom) return;
  classroom.students = classroom.students.filter((s) => s.toString() !== req.params.studentId);
  await classroom.save();
  res.json({ message: 'Student removed from class' });
});

// POST /api/classes/:id/sessions - start taking attendance (reuses an open session)
router.post('/:id/sessions', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const classroom = await loadClassForTeacher(req, res, req.params.id);
  if (!classroom) return;

  let session;
  try {
    session = await AttendanceSession.findOneAndUpdate(
      { classroom: classroom._id, status: 'open' },
      { $setOnInsert: { classroom: classroom._id, teacher: req.user.id, status: 'open', startedAt: new Date(), records: [] } },
      { upsert: true, returnDocument: 'after' }
    );
  } catch (error) {
    if (error.code !== 11000) throw error;
    // Another request opened the session at the same moment; use that one.
    session = await AttendanceSession.findOne({ classroom: classroom._id, status: 'open' });
  }
  res.status(201).json({ id: session._id, startedAt: session.startedAt, status: session.status });
});

// GET /api/classes/:id/sessions - list sessions for the class
router.get('/:id/sessions', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const classroom = await loadClassForTeacher(req, res, req.params.id);
  if (!classroom) return;
  const sessions = await AttendanceSession.find({ classroom: classroom._id }).sort({ startedAt: -1 });
  res.json(sessions.map((s) => ({
    id: s._id,
    startedAt: s.startedAt,
    endedAt: s.endedAt,
    status: s.status,
    presentCount: s.records.length,
    classSize: classroom.students.length
  })));
});

const loadReport = async (classroom) => {
  await classroom.populate('students', 'name email');
  const sessions = await AttendanceSession.find({ classroom: classroom._id }).lean();
  const students = [...classroom.students].sort((a, b) => a.name.localeCompare(b.name));
  return buildReport(students, sessions);
};

// GET /api/classes/:id/report - attendance report as JSON
router.get('/:id/report', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const classroom = await loadClassForTeacher(req, res, req.params.id);
  if (!classroom) return;
  const report = await loadReport(classroom);
  res.json({ class: { id: classroom._id, name: classroom.name, subject: classroom.subject }, ...report });
});

// GET /api/classes/:id/report.csv - attendance report as a CSV download
router.get('/:id/report.csv', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const classroom = await loadClassForTeacher(req, res, req.params.id);
  if (!classroom) return;
  const report = await loadReport(classroom);
  const csv = reportToCsv(report, process.env.REPORT_TIMEZONE || 'Asia/Kolkata');
  const safeName = classroom.name.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'class';
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="attendance-${safeName}.csv"`);
  res.send('﻿' + csv); // BOM so Excel reads names in any language correctly
});

module.exports = router;
