const mongoose = require('mongoose');

const lostFoundSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['lost', 'found'], required: true },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    category: {
      type: String,
      enum: [
        'Electronics',
        'Books & Notes',
        'Stationery',
        'Clothing & Bags',
        'ID & Cards',
        'Keys',
        'Bottle & Lunchbox',
        'Other'
      ],
      default: 'Other'
    },
    location: { type: String, required: true, trim: true, maxlength: 120 },
    // GPS point of the place (optional). Older posts simply do not have it.
    geo: {
      lat: { type: Number, min: -90, max: 90 },
      lng: { type: Number, min: -180, max: 180 },
      accuracy: { type: Number, min: 0 } // metres
    },
    eventDate: { type: Date, required: true }, // when it was lost / found
    imageUrl: { type: String, default: '' },
    imagePublicId: { type: String, default: '' },
    contactInfo: { type: String, required: true, trim: true, maxlength: 120 },
    status: { type: String, enum: ['open', 'resolved'], default: 'open' },
    resolvedAt: Date,
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
);

lostFoundSchema.index({ status: 1, type: 1, createdAt: -1 });
lostFoundSchema.index({ postedBy: 1, createdAt: -1 });

module.exports = mongoose.model('LostFound', lostFoundSchema);