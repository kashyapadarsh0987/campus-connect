const mongoose = require('mongoose');

// A student's enrolled face. Only numeric face descriptors (128 numbers per
// sample, computed in the browser) are stored, never the photo itself.
// Descriptors are excluded from queries by default and are never sent back
// to any browser.
const faceProfileSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  descriptors: {
    type: [[Number]],
    required: true,
    select: false
  },
  consentGivenAt: {
    type: Date,
    required: true
  },
  consentVersion: {
    type: String,
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('FaceProfile', faceProfileSchema);
