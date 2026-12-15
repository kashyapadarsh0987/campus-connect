const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const { sendVerificationEmail, sendPasswordResetEmail } = require('../utils/mailer');
const { requireAuth } = require('../middleware/auth');
const { checkPortal } = require('../utils/portals');

const router = express.Router();

// Sirf sahi format ke email: naam@domain.com
const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

const CODE_TTL_MS = 10 * 60 * 1000; // code 10 minute chalta hai
const MAX_ATTEMPTS = 5; // galat code ki limit
const RESEND_COOLDOWN_MS = 60 * 1000; // dobara code ke beech 60 second

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Email se user dhoondo (capital/small letters ka farak nahi)
const findUserByEmail = (email) =>
  User.findOne({ email: new RegExp(`^${escapeRegex(email)}$`, 'i') });

const cleanEmail = (value) => (typeof value === 'string' ? value.trim().toLowerCase() : '');

const validatePassword = (password) => {
  if (password.length < 8) return 'Password must be at least 8 characters';
  if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter';
  if (!/[0-9]/.test(password)) return 'Password must contain at least one number';
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    return 'Password must contain at least one special character (!@#$% etc.)';
  }
  return '';
};

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role
});

// ---------- 6 digit code ke helpers ----------
// slotName: 'verification' ya 'passwordReset'

const generateCode = () => String(crypto.randomInt(100000, 1000000));

const hashCode = (userId, slotName, code) =>
  crypto
    .createHmac('sha256', process.env.JWT_SECRET)
    .update(`${slotName}:${userId}:${code}`)
    .digest('hex');

const safeEqual = (a, b) => {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
};

const setCode = (user, slotName, code) => {
  const slot = user[slotName];
  slot.codeHash = hashCode(user._id, slotName, code);
  slot.expiresAt = new Date(Date.now() + CODE_TTL_MS);
  slot.attempts = 0;
  slot.lastSentAt = new Date();
};

const clearCode = (user, slotName) => {
  const slot = user[slotName];
  slot.codeHash = undefined;
  slot.expiresAt = undefined;
  slot.attempts = 0;
};

const cooldownLeft = (user, slotName) => {
  const last = user[slotName].lastSentAt;
  if (!last) return 0;
  return Math.max(0, Math.ceil((last.getTime() + RESEND_COOLDOWN_MS - Date.now()) / 1000));
};

// Email na ja paye to user turant dobara try kar sake
const releaseCooldown = async (user, slotName) => {
  user[slotName].lastSentAt = undefined;
  await user.save();
};

// Code check karta hai. Galat ho to attempts badhata hai.
const checkCode = async (user, slotName, code) => {
  const slot = user[slotName];

  if (!slot.codeHash || !slot.expiresAt || slot.expiresAt.getTime() < Date.now()) {
    return { ok: false, status: 400, message: 'This code has expired. Please request a new one.' };
  }
  if (slot.attempts >= MAX_ATTEMPTS) {
    return { ok: false, status: 429, message: 'Too many wrong attempts. Please request a new code.' };
  }

  if (!safeEqual(hashCode(user._id, slotName, code), slot.codeHash)) {
    slot.attempts += 1;
    await user.save();
    const left = MAX_ATTEMPTS - slot.attempts;
    return {
      ok: false,
      status: 400,
      message:
        left > 0
          ? `Incorrect code. ${left} attempt${left === 1 ? '' : 's'} left.`
          : 'Too many wrong attempts. Please request a new code.'
    };
  }

  return { ok: true };
};

const isSixDigits = (value) => typeof value === 'string' && /^\d{6}$/.test(value.trim());

// ---------- REGISTER ----------
// Open sign-up only ever makes students. Teacher and admin accounts are made
// by an admin (Admin dashboard or scripts/createUser.js).
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ message: 'Invalid input' });
    }

    const cleanName = name.trim();
    const emailValue = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      return res.status(400).json({ message: 'Please enter your full name' });
    }
    if (!EMAIL_REGEX.test(emailValue)) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }
    const passwordError = validatePassword(password);
    if (passwordError) {
      return res.status(400).json({ message: passwordError });
    }

    const existingUser = await findUserByEmail(emailValue);
    if (existingUser) {
      // Pehle register hua par verify nahi kiya: password mat badlo, bas verify karne bhejo
      if (existingUser.emailVerified === false) {
        return res.status(400).json({
          message: 'This email is registered but not verified yet. Please verify it to continue.',
          needsVerification: true,
          email: existingUser.email
        });
      }
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const code = generateCode();

    const newUser = new User({
      name: cleanName,
      email: emailValue,
      password: hashedPassword,
      role: 'student',
      emailVerified: false
    });
    setCode(newUser, 'verification', code);
    await newUser.save();

    let emailSent = true;
    try {
      await sendVerificationEmail(newUser.email, newUser.name, code);
    } catch (mailError) {
      emailSent = false;
      console.error('Verification email failed:', mailError.message);
      await releaseCooldown(newUser, 'verification');
    }

    res.status(201).json({
      message: emailSent
        ? 'Account created. We sent a 6 digit code to your email.'
        : 'Account created, but we could not send the email. Tap "Resend code" on the next screen.',
      email: newUser.email,
      emailSent
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ---------- VERIFY EMAIL ----------
router.post('/verify-email', async (req, res) => {
  try {
    const email = cleanEmail(req.body.email);
    const { code } = req.body;

    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }
    if (!isSixDigits(code)) {
      return res.status(400).json({ message: 'Please enter the 6 digit code' });
    }

    const user = await findUserByEmail(email).select('+verification.codeHash');
    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired code' });
    }

    if (user.emailVerified !== false) {
      return res.json({ message: 'Email is already verified. Please login.', alreadyVerified: true });
    }

    const result = await checkCode(user, 'verification', code.trim());
    if (!result.ok) {
      return res.status(result.status).json({ message: result.message });
    }

    user.emailVerified = true;
    clearCode(user, 'verification');
    await user.save();

    // Code sahi hai, to seedha login bhi kara do
    res.json({
      message: 'Email verified successfully',
      token: signToken(user),
      user: publicUser(user)
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ---------- RESEND VERIFICATION CODE ----------
router.post('/resend-verification', async (req, res) => {
  try {
    const email = cleanEmail(req.body.email);
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }

    const generic = { message: 'If this account needs verification, a new code has been sent to your email.' };

    const user = await findUserByEmail(email);
    if (!user || user.emailVerified !== false) {
      return res.json(generic);
    }

    const wait = cooldownLeft(user, 'verification');
    if (wait > 0) {
      return res.status(429).json({
        message: `Please wait ${wait} seconds before requesting another code.`,
        retryAfter: wait
      });
    }

    const code = generateCode();
    setCode(user, 'verification', code);
    await user.save();

    try {
      await sendVerificationEmail(user.email, user.name, code);
    } catch (mailError) {
      console.error('Verification email failed:', mailError.message);
      await releaseCooldown(user, 'verification');
      return res.status(502).json({ message: 'We could not send the email right now. Please try again in a minute.' });
    }

    res.json(generic);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ---------- FORGOT PASSWORD ----------
router.post('/forgot-password', async (req, res) => {
  try {
    const email = cleanEmail(req.body.email);
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }

    // Email registered ho ya na ho, jawab ek jaisa (taaki koi pata na laga sake)
    const generic = { message: 'If this email is registered, a reset code has been sent.' };

    const user = await findUserByEmail(email);
    if (!user || cooldownLeft(user, 'passwordReset') > 0) {
      return res.json(generic);
    }

    const code = generateCode();
    setCode(user, 'passwordReset', code);
    await user.save();

    try {
      await sendPasswordResetEmail(user.email, user.name, code);
    } catch (mailError) {
      console.error('Password reset email failed:', mailError.message);
      await releaseCooldown(user, 'passwordReset');
    }

    res.json(generic);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ---------- RESET PASSWORD ----------
router.post('/reset-password', async (req, res) => {
  try {
    const email = cleanEmail(req.body.email);
    const { code, newPassword } = req.body;

    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }
    if (!isSixDigits(code)) {
      return res.status(400).json({ message: 'Please enter the 6 digit code' });
    }
    if (typeof newPassword !== 'string') {
      return res.status(400).json({ message: 'Invalid input' });
    }
    const passwordError = validatePassword(newPassword);
    if (passwordError) {
      return res.status(400).json({ message: passwordError });
    }

    const user = await findUserByEmail(email).select('+passwordReset.codeHash');
    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired code' });
    }

    const result = await checkCode(user, 'passwordReset', code.trim());
    if (!result.ok) {
      return res.status(result.status).json({ message: result.message });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    clearCode(user, 'passwordReset');
    // Reset code email me aaya, matlab email asli hai
    user.emailVerified = true;
    clearCode(user, 'verification');
    await user.save();

    res.json({ message: 'Password updated. You can now login.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ---------- LOGIN ----------
// Body: { email, password, portal } where portal is 'student' (default),
// 'teacher' or 'admin'. Each role can only sign in on its own login page.
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const portal = req.body.portal || 'student';

    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const user = await findUserByEmail(email.trim());
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Account sirf apne role ke login page se andar aa sakta hai
    const portalError = checkPortal(portal, user.role);
    if (portalError) {
      return res.status(portalError.status).json({
        message: portalError.message,
        loginPath: portalError.loginPath
      });
    }

    // Password sahi hai par email verify nahi hua: naya code bhejo aur verify page par bhejo
    if (user.emailVerified === false) {
      if (cooldownLeft(user, 'verification') <= 0) {
        try {
          const code = generateCode();
          setCode(user, 'verification', code);
          await user.save();
          await sendVerificationEmail(user.email, user.name, code);
        } catch (mailError) {
          console.error('Verification email failed:', mailError.message);
          await releaseCooldown(user, 'verification');
        }
      }
      return res.status(403).json({
        message: 'Please verify your email to continue.',
        needsVerification: true,
        email: user.email
      });
    }

    res.json({
      token: signToken(user),
      user: publicUser(user)
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ---------- ME ----------
// The signed-in user, read fresh from the database so the app picks up a
// role change without a new login
router.get('/me', requireAuth, (req, res) => {
  res.json(req.user);
});

module.exports = router;