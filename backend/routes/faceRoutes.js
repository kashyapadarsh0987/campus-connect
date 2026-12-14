const express = require('express');
const FaceProfile = require('../models/faceProfile');
const User = require('../models/user');
const { requireAuth, requireRole } = require('../middleware/auth');
const { isValidDescriptor, euclideanDistance, matchFaces } = require('../utils/faceMatch');

const router = express.Router();

// Bump this when the consent text shown on the enrollment page changes.
const CONSENT_VERSION = '2026-12-v1';
const MIN_SAMPLES = 3;
const MAX_SAMPLES = 5;
// Samples taken in one enrollment must look like the same person.
const MAX_SAMPLE_SPREAD = 0.6;
// A new face this close to someone else's enrolled face is treated as a duplicate.
const DUPLICATE_THRESHOLD = 0.45;

const roundDescriptor = (d) => d.map((n) => Number(n.toFixed(6)));

// GET /api/face/me - enrollment status for the logged-in user (no face data returned)
router.get('/me', requireAuth, async (req, res) => {
  const profile = await FaceProfile.findOne({ student: req.user.id }).select('+descriptors');
  if (!profile) {
    return res.json({ enrolled: false, consentVersion: CONSENT_VERSION });
  }
  res.json({
    enrolled: true,
    samples: profile.descriptors.length,
    consentGivenAt: profile.consentGivenAt,
    consentVersion: profile.consentVersion,
    currentConsentVersion: CONSENT_VERSION
  });
});

// POST /api/face/enroll - a student enrolls (or re-enrolls) their own face
router.post('/enroll', requireAuth, requireRole('student'), async (req, res) => {
  const { consent, descriptors } = req.body || {};

  if (consent !== true) {
    return res.status(400).json({ message: 'You must give consent before your face can be enrolled' });
  }
  if (!Array.isArray(descriptors) || descriptors.length < MIN_SAMPLES || descriptors.length > MAX_SAMPLES) {
    return res.status(400).json({ message: `Send between ${MIN_SAMPLES} and ${MAX_SAMPLES} face samples` });
  }
  if (!descriptors.every(isValidDescriptor)) {
    return res.status(400).json({ message: 'Invalid face data' });
  }

  for (let i = 0; i < descriptors.length; i++) {
    for (let j = i + 1; j < descriptors.length; j++) {
      if (euclideanDistance(descriptors[i], descriptors[j]) > MAX_SAMPLE_SPREAD) {
        return res.status(400).json({
          message: 'The samples do not look like the same person. Make sure only you are in front of the camera and try again.'
        });
      }
    }
  }

  // Stop one face being enrolled on two accounts (a common way to mark a proxy).
  const others = await FaceProfile.find({ student: { $ne: req.user.id } })
    .select('+descriptors')
    .lean();
  if (others.length > 0) {
    const profiles = others.map((p) => ({ studentId: p.student.toString(), name: '', descriptors: p.descriptors }));
    const matches = matchFaces(descriptors, profiles, { threshold: DUPLICATE_THRESHOLD, minMargin: 0 });
    if (matches.some(Boolean)) {
      return res.status(409).json({
        message: 'This face is already enrolled on another account. Please ask your teacher or an admin for help.'
      });
    }
  }

  const profile = await FaceProfile.findOneAndUpdate(
    { student: req.user.id },
    {
      student: req.user.id,
      descriptors: descriptors.map(roundDescriptor),
      consentGivenAt: new Date(),
      consentVersion: CONSENT_VERSION
    },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
  );

  res.status(201).json({
    message: 'Face enrolled successfully',
    enrolled: true,
    consentGivenAt: profile.consentGivenAt
  });
});

// DELETE /api/face/me - a student deletes their own face data at any time
router.delete('/me', requireAuth, async (req, res) => {
  const result = await FaceProfile.deleteOne({ student: req.user.id });
  res.json({
    message: result.deletedCount ? 'Your face data has been deleted' : 'You had no face data stored',
    deleted: result.deletedCount > 0
  });
});

// DELETE /api/face/:studentId - an admin deletes a student's face data
router.delete('/:studentId', requireAuth, requireRole('admin'), async (req, res) => {
  const student = await User.findById(req.params.studentId).catch(() => null);
  if (!student) {
    return res.status(404).json({ message: 'User not found' });
  }
  const result = await FaceProfile.deleteOne({ student: student._id });
  res.json({ message: 'Face data deleted', deleted: result.deletedCount > 0 });
});

module.exports = router;
