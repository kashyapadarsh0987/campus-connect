const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const jwt = require('jsonwebtoken');
const cloudinary = require('cloudinary').v2;
const LostFound = require('../models/lostFound');
const User = require('../models/user');

const router = express.Router();

const CATEGORIES = LostFound.schema.path('category').enumValues;
const DAY = 24 * 60 * 60 * 1000;
const MAX_POSTS_PER_DAY = 10;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true
});

// ---------- helpers ----------
const text = (value) => (typeof value === 'string' ? value.trim() : '');
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const round = (n, places) => Number(n.toFixed(places));

// Reads the optional GPS point from the form data and validates it
const parseGeo = (body) => {
  const rawLat = text(body.latitude);
  const rawLng = text(body.longitude);

  if (!rawLat && !rawLng) return { geo: null };

  const lat = Number(rawLat);
  const lng = Number(rawLng);
  if (
    !rawLat ||
    !rawLng ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return { error: 'The location is not valid. Please try capturing it again.' };
  }

  const geo = { lat: round(lat, 6), lng: round(lng, 6) };
  const accuracy = Number(text(body.accuracy));
  if (Number.isFinite(accuracy) && accuracy >= 0) {
    geo.accuracy = Math.min(Math.round(accuracy), 100000);
  }
  return { geo };
};

// Login is required: contact details are only visible to logged-in students
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ message: 'No token provided' });
  }
  try {
    req.user = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

router.use(verifyToken);

// Checks the real bytes of the file so only genuine JPG / PNG / WebP images get through
const looksLikeImage = (buf) => {
  if (!buf || buf.length < 12) return false;
  const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isPng = buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const isWebp =
    buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP';
  return isJpeg || isPng || isWebp;
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) return cb(null, true);
    cb(new Error('Only JPG, PNG or WebP images are allowed'));
  }
}).single('image');

const handleUpload = (req, res, next) => {
  upload(req, res, (err) => {
    if (!err) return next();
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'The image must be 5 MB or smaller' });
    }
    return res.status(400).json({ message: err.message || 'Could not read the image' });
  });
};

const uploadToCloudinary = (buffer) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'campus-connect-lost-found',
        resource_type: 'image',
        transformation: [{ width: 1200, height: 1200, crop: 'limit' }]
      },
      (error, result) => (error ? reject(error) : resolve(result))
    );
    stream.end(buffer);
  });

// Only the poster or an admin can manage a post (the admin role is read from the database)
const canManage = async (userId, item) => {
  if (String(item.postedBy) === String(userId)) return true;
  const user = await User.findById(userId).select('role');
  return user?.role === 'admin';
};

// ---------- GET /api/lostfound ----------
router.get('/', async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(24, Math.max(1, parseInt(req.query.limit, 10) || 12));
    const { type, category, status } = req.query;
    const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 60) : '';

    const filter = { status: status === 'resolved' ? 'resolved' : 'open' };
    if (['lost', 'found'].includes(type)) filter.type = type;
    if (CATEGORIES.includes(category)) filter.category = category;
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ title: rx }, { description: rx }, { location: rx }];
    }

    const [total, items, openLost, openFound, resolved] = await Promise.all([
      LostFound.countDocuments(filter),
      LostFound.find(filter)
        .select('-imagePublicId')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('postedBy', 'name')
        .lean(),
      LostFound.countDocuments({ type: 'lost', status: 'open' }),
      LostFound.countDocuments({ type: 'found', status: 'open' }),
      LostFound.countDocuments({ status: 'resolved' })
    ]);

    res.json({
      items,
      total,
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
      counts: { lost: openLost, found: openFound, resolved }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ---------- POST /api/lostfound (with photo and optional GPS point) ----------
router.post('/', handleUpload, async (req, res) => {
  let imagePublicId = '';
  try {
    const type = text(req.body.type);
    const title = text(req.body.title);
    const description = text(req.body.description);
    const category = text(req.body.category) || 'Other';
    const location = text(req.body.location);
    const contactInfo = text(req.body.contactInfo);
    const when = new Date(text(req.body.eventDate));

    if (!['lost', 'found'].includes(type)) {
      return res.status(400).json({ message: 'Please choose lost or found' });
    }
    if (title.length < 3 || title.length > 100) {
      return res.status(400).json({ message: 'Title must be 3 to 100 characters' });
    }
    if (!CATEGORIES.includes(category)) {
      return res.status(400).json({ message: 'Please choose a valid category' });
    }
    if (location.length < 2 || location.length > 120) {
      return res.status(400).json({ message: 'Please tell us where it was (2 to 120 characters)' });
    }
    if (description.length > 1000) {
      return res.status(400).json({ message: 'Description can be at most 1000 characters' });
    }
    if (contactInfo.length < 3 || contactInfo.length > 120) {
      return res.status(400).json({ message: 'Please tell people how to reach you (3 to 120 characters)' });
    }
    if (Number.isNaN(when.getTime())) {
      return res.status(400).json({ message: 'Please choose a valid date' });
    }
    if (when.getTime() > Date.now() + DAY) {
      return res.status(400).json({ message: 'The date cannot be in the future' });
    }
    if (when.getTime() < Date.now() - 365 * DAY) {
      return res.status(400).json({ message: 'That date is too old' });
    }
    if (type === 'found' && !req.file) {
      return res.status(400).json({ message: 'Please add a photo of the item you found' });
    }

    const geoResult = parseGeo(req.body);
    if (geoResult.error) {
      return res.status(400).json({ message: geoResult.error });
    }

    // Spam protection: one user can post at most 10 items in 24 hours
    const recent = await LostFound.countDocuments({
      postedBy: req.user.id,
      createdAt: { $gte: new Date(Date.now() - DAY) }
    });
    if (recent >= MAX_POSTS_PER_DAY) {
      return res.status(429).json({ message: 'You have posted too many items today. Please try again tomorrow.' });
    }

    let imageUrl = '';
    if (req.file) {
      if (!looksLikeImage(req.file.buffer)) {
        return res.status(400).json({ message: 'That file is not a valid image' });
      }
      try {
        const result = await uploadToCloudinary(req.file.buffer);
        imageUrl = result.secure_url;
        imagePublicId = result.public_id;
      } catch (uploadError) {
        console.error('Lost & found image upload failed:', uploadError.message);
        return res.status(502).json({ message: 'Could not upload the photo. Please try again.' });
      }
    }

    const item = await LostFound.create({
      type,
      title,
      description,
      category,
      location,
      eventDate: when,
      imageUrl,
      imagePublicId,
      contactInfo,
      postedBy: req.user.id,
      ...(geoResult.geo ? { geo: geoResult.geo } : {})
    });

    res.status(201).json({ message: 'Posted successfully', item: { _id: item._id } });
  } catch (error) {
    // If saving failed, remove the photo that was already uploaded
    if (imagePublicId) {
      cloudinary.uploader.destroy(imagePublicId).catch(() => {});
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ---------- PATCH /api/lostfound/:id/status  body: { status: 'open' | 'resolved' } ----------
router.patch('/:id/status', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid item id' });
    }
    const status = text(req.body.status);
    if (!['open', 'resolved'].includes(status)) {
      return res.status(400).json({ message: 'Status must be open or resolved' });
    }

    const item = await LostFound.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    if (!(await canManage(req.user.id, item))) {
      return res.status(403).json({ message: 'Not authorized to update this item' });
    }

    item.status = status;
    item.resolvedAt = status === 'resolved' ? new Date() : undefined;
    await item.save();

    res.json({
      message: status === 'resolved' ? 'Marked as returned' : 'Reopened',
      status: item.status
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ---------- DELETE /api/lostfound/:id ----------
router.delete('/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid item id' });
    }

    const item = await LostFound.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    if (!(await canManage(req.user.id, item))) {
      return res.status(403).json({ message: 'Not authorized to delete this item' });
    }

    if (item.imagePublicId) {
      cloudinary.uploader.destroy(item.imagePublicId).catch(() => {});
    }
    await item.deleteOne();

    res.json({ message: 'Item deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;