const express = require('express');
const PlacementStory = require('../models/placementStory');
const jwt = require('jsonwebtoken');

const router = express.Router();

// Middleware to verify JWT token
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ message: 'No token provided' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

// POST - Create a new placement story (protected route)
router.post('/', verifyToken, async (req, res) => {
  try {
    const { companyName, role, package: pkg, strategy, batchYear, contactEmail, linkedinUrl, showContact } = req.body;

    const newStory = new PlacementStory({
      companyName,
      role,
      package: pkg,
      strategy,
      batchYear,
      contactEmail,
      linkedinUrl,
      showContact,
      postedBy: req.user.id
    });

    await newStory.save();
    res.status(201).json({ message: 'Placement story posted successfully', story: newStory });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET - Get all placement stories
router.get('/', async (req, res) => {
  try {
    const stories = await PlacementStory.find()
      .populate('postedBy', 'name email')
      .sort({ createdAt: -1 });

    // Hide contact info unless showContact is true
    const filteredStories = stories.map((story) => {
      const storyObj = story.toObject();
      if (!storyObj.showContact) {
        delete storyObj.contactEmail;
        delete storyObj.linkedinUrl;
      }
      return storyObj;
    });

    res.json(filteredStories);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET - Get a single placement story by ID
router.get('/:id', async (req, res) => {
  try {
    const story = await PlacementStory.findById(req.params.id).populate('postedBy', 'name email');
    if (!story) {
      return res.status(404).json({ message: 'Placement story not found' });
    }

    const storyObj = story.toObject();
    if (!storyObj.showContact) {
      delete storyObj.contactEmail;
      delete storyObj.linkedinUrl;
    }

    res.json(storyObj);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// DELETE - Delete a placement story (only owner or admin)
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const story = await PlacementStory.findById(req.params.id);
    if (!story) {
      return res.status(404).json({ message: 'Placement story not found' });
    }

    if (story.postedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this story' });
    }

    await PlacementStory.findByIdAndDelete(req.params.id);
    res.json({ message: 'Placement story deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;