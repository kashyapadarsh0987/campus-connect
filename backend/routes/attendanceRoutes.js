const express = require('express');
const mongoose = require('mongoose');
const AttendanceSession = require('../models/attendanceSession');
const FaceProfile = require('../models/faceProfile');
const { requireAuth, requireRole } = require('../middleware/auth');
const { loadClassForTeacher } = require('../utils/classAccess');
const { isValidDescriptor, matchFaces } = require('../utils/faceMatch');

const router = express.Router();

const MAX_FACES_PER_REQUEST = 60;
const MATCH_THRESHOLD = Number(process.env.FACE_MATCH_THRESHOLD) || 0.5;

router.use(requireAuth, requireRole('teacher', 'admin'));

// Loads a session plus its class, checking the user teaches that class.
const loadSession = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(404).json({ message: 'Session not found' });
    return null;
  }
  const session = await AttendanceSession.findById(req.params.id);
  if (!session) {
    res.status(404).json({ message: 'Session not found' });
    return null;
  }
  const classroom = await loadClassForTeacher(req, res, session.classroom);
  if (!classroom) return null;
  return { session, classroom };
};

const isInClass = (classroom, studentId) =>
  classroom.students.some((s) => s.toString() === String(studentId));

// GET /api/attendance/sessions/:id - session with the class roster and who is present
router.get('/sessions/:id', async (req, res) => {
  const loaded = await loadSession(req, res);
  if (!loaded) return;
  const { session, classroom } = loaded;
  await classroom.populate('students', 'name email');

  const enrolled = await FaceProfile.find({ student: { $in: classroom.students.map((s) => s._id) } }).select('student');
  const enrolledIds = new Set(enrolled.map((p) => p.student.toString()));
  const recordByStudent = new Map(session.records.map((r) => [r.student.toString(), r]));

  res.json({
    id: session._id,
    status: session.status,
    startedAt: session.startedAt,
    endedAt: session.endedAt,
    class: { id: classroom._id, name: classroom.name, subject: classroom.subject },
    students: classroom.students
      .map((s) => {
        const record = recordByStudent.get(s._id.toString());
        return {
          id: s._id,
          name: s.name,
          email: s.email,
          faceEnrolled: enrolledIds.has(s._id.toString()),
          present: Boolean(record),
          method: record?.method,
          markedAt: record?.markedAt
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name))
  });
});

// POST /api/attendance/sessions/:id/identify
// Body: { descriptors: [[128 numbers], ...] } - one per face seen on camera.
// Compares them only with students of this class. Enrolled face data never
// leaves the server; the response holds only names and match distances.
router.post('/sessions/:id/identify', async (req, res) => {
  const loaded = await loadSession(req, res);
  if (!loaded) return;
  const { session, classroom } = loaded;
  if (session.status !== 'open') {
    return res.status(400).json({ message: 'This session is closed' });
  }

  const { descriptors } = req.body || {};
  if (!Array.isArray(descriptors) || descriptors.length === 0) {
    return res.status(400).json({ message: 'No faces sent' });
  }
  if (descriptors.length > MAX_FACES_PER_REQUEST) {
    return res.status(400).json({ message: `Send at most ${MAX_FACES_PER_REQUEST} faces at once` });
  }
  if (!descriptors.every(isValidDescriptor)) {
    return res.status(400).json({ message: 'Invalid face data' });
  }

  const profiles = await FaceProfile.find({ student: { $in: classroom.students } })
    .select('+descriptors')
    .populate('student', 'name')
    .lean();

  const matches = matchFaces(
    descriptors,
    profiles
      .filter((p) => p.student)
      .map((p) => ({ studentId: p.student._id.toString(), name: p.student.name, descriptors: p.descriptors })),
    { threshold: MATCH_THRESHOLD }
  );

  res.json({ matches });
});

// POST /api/attendance/sessions/:id/mark
// Body: { studentId, method: 'face' | 'manual', distance?, livenessPassed? }
router.post('/sessions/:id/mark', async (req, res) => {
  const loaded = await loadSession(req, res);
  if (!loaded) return;
  const { session, classroom } = loaded;
  if (session.status !== 'open') {
    return res.status(400).json({ message: 'This session is closed' });
  }

  const { studentId, method, distance, livenessPassed } = req.body || {};
  if (!['face', 'manual'].includes(method)) {
    return res.status(400).json({ message: 'Method must be face or manual' });
  }
  if (!mongoose.isValidObjectId(studentId) || !isInClass(classroom, studentId)) {
    return res.status(400).json({ message: 'That student is not in this class' });
  }

  // Add the record only if the student is not already marked (atomic, so two
  // quick scans of the same face cannot create duplicates).
  await AttendanceSession.updateOne(
    { _id: session._id, 'records.student': { $ne: studentId } },
    {
      $push: {
        records: {
          student: studentId,
          method,
          markedAt: new Date(),
          ...(method === 'face' && Number.isFinite(distance) ? { distance } : {}),
          ...(method === 'face' ? { livenessPassed: Boolean(livenessPassed) } : {})
        }
      }
    }
  );
  res.json({ message: 'Marked present' });
});

// DELETE /api/attendance/sessions/:id/mark/:studentId - teacher marks a student absent again
router.delete('/sessions/:id/mark/:studentId', async (req, res) => {
  const loaded = await loadSession(req, res);
  if (!loaded) return;
  const { session } = loaded;
  if (session.status !== 'open') {
    return res.status(400).json({ message: 'This session is closed' });
  }
  if (!mongoose.isValidObjectId(req.params.studentId)) {
    return res.status(400).json({ message: 'Invalid student' });
  }
  await AttendanceSession.updateOne(
    { _id: session._id },
    { $pull: { records: { student: req.params.studentId } } }
  );
  res.json({ message: 'Marked absent' });
});

// POST /api/attendance/sessions/:id/close - finish taking attendance
router.post('/sessions/:id/close', async (req, res) => {
  const loaded = await loadSession(req, res);
  if (!loaded) return;
  const { session } = loaded;
  if (session.status !== 'closed') {
    session.status = 'closed';
    session.endedAt = new Date();
    await session.save();
  }
  res.json({ message: 'Session closed', presentCount: session.records.length });
});

// DELETE /api/attendance/sessions/:id - discard a session started by mistake
router.delete('/sessions/:id', async (req, res) => {
  const loaded = await loadSession(req, res);
  if (!loaded) return;
  await AttendanceSession.deleteOne({ _id: loaded.session._id });
  res.json({ message: 'Session discarded' });
});

module.exports = router;
