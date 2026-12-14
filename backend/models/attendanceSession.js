const mongoose = require('mongoose');

const attendanceRecordSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  markedAt: {
    type: Date,
    default: Date.now
  },
  // 'face' = recognised on camera, 'manual' = teacher marked by hand
  method: {
    type: String,
    enum: ['face', 'manual'],
    required: true
  },
  // Face match distance (lower is closer). Only set for method 'face'.
  distance: Number,
  // Whether a blink was seen before marking (simple liveness check)
  livenessPassed: Boolean
}, { _id: false });

// One lecture / period of a class. Students with a record are present;
// everyone else in the class is absent for this session.
const attendanceSessionSchema = new mongoose.Schema({
  classroom: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Classroom',
    required: true
  },
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  startedAt: {
    type: Date,
    default: Date.now
  },
  endedAt: Date,
  status: {
    type: String,
    enum: ['open', 'closed'],
    default: 'open'
  },
  records: [attendanceRecordSchema]
}, { timestamps: true });

// At most one open session per class, so two quick "start" clicks share one.
attendanceSessionSchema.index(
  { classroom: 1 },
  { unique: true, partialFilterExpression: { status: 'open' } }
);

module.exports = mongoose.model('AttendanceSession', attendanceSessionSchema);
