const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// Load .env first: some route files read process.env as soon as they are required
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const doubtRoutes = require('./routes/doubtRoutes');
const answerRoutes = require('./routes/answerRoutes');
const noteRoutes = require('./routes/noteRoutes');
const placementRoutes = require('./routes/placementRoutes');
const lostFoundRoutes = require('./routes/lostFoundRoutes');
const faceRoutes = require('./routes/faceRoutes');
const classRoutes = require('./routes/classRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// Middleware
app.use(cors());
// Face data is sent as numbers, so allow a slightly larger JSON body
app.use(express.json({ limit: '1mb' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/doubts', doubtRoutes);
app.use('/api/answers', answerRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/placements', placementRoutes);
app.use('/api/lostfound', lostFoundRoutes);
app.use('/api/face', faceRoutes);
app.use('/api/classes', classRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/admin', adminRoutes);

// Test route
app.get('/', (req, res) => {
  res.send('Campus Connect Backend is running!');
});

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected successfully'))
  .catch((err) => console.log('MongoDB connection error:', err));

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
