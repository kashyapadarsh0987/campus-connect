const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['student', 'teacher', 'admin'],
    default: 'student'
  },

  // Purane users ke documents me ye field nahi hota, to wo true maane jaate hain.
  // Naye signup par authRoutes isse false set karta hai, jab tak code verify na ho.
  emailVerified: {
    type: Boolean,
    default: true
  },

  // Email verification ka code (hash karke save hota hai, plain nahi)
  verification: {
    codeHash: { type: String, select: false },
    expiresAt: Date,
    attempts: { type: Number, default: 0 },
    lastSentAt: Date
  },

  // Password reset ka code
  passwordReset: {
    codeHash: { type: String, select: false },
    expiresAt: Date,
    attempts: { type: Number, default: 0 },
    lastSentAt: Date
  }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);