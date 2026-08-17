const mongoose = require('mongoose');

const placementStorySchema = new mongoose.Schema({
  companyName: {
    type: String,
    required: true
  },
  role: {
    type: String
  },
  package: {
    type: String
  },
  strategy: {
    type: String,
    required: true
  },
  batchYear: {
    type: String,
    required: true
  },
  contactEmail: {
    type: String
  },
  linkedinUrl: {
    type: String
  },
  showContact: {
    type: Boolean,
    default: false
  },
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('PlacementStory', placementStorySchema);