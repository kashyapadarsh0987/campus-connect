const mongoose = require('mongoose');
const Classroom = require('../models/classroom');

// Loads a class and checks the logged-in user is its teacher (or an admin).
// Sends the error response itself and returns null when access is refused.
const loadClassForTeacher = async (req, res, classId) => {
  if (!mongoose.isValidObjectId(classId)) {
    res.status(404).json({ message: 'Class not found' });
    return null;
  }
  const classroom = await Classroom.findById(classId);
  if (!classroom) {
    res.status(404).json({ message: 'Class not found' });
    return null;
  }
  const isOwner = classroom.teacher.toString() === req.user.id;
  if (!isOwner && req.user.role !== 'admin') {
    res.status(403).json({ message: 'Only this class\'s teacher can do this' });
    return null;
  }
  return classroom;
};

module.exports = { loadClassForTeacher };
