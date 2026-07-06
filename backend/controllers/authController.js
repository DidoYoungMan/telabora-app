const asyncHandler = require('express-async-handler');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const signToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET || 'Telabora2025', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

/**
 * POST /auth/register
 * Body: { email, password, full_name }
 */
exports.register = asyncHandler(async (req, res) => {
  const { email, password, full_name } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'email and password are required' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' });
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) return res.status(409).json({ error: 'Email already registered' });

  const user = await User.create({ email, password, full_name });
  const token = signToken(user._id);

  res.status(201).json({ token, user: user.toSafeObject() });
});

/**
 * POST /auth/login
 * Body: { email, password }
 */
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'email and password are required' });
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !user.active) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const valid = await user.comparePassword(password);
  if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  const token = signToken(user._id);
  res.json({ token, user: user.toSafeObject() });
});

/**
 * GET /auth/me
 * Returns current user (requires auth middleware).
 */
exports.me = asyncHandler(async (req, res) => {
  res.json({ user: req.user.toSafeObject ? req.user.toSafeObject() : req.user });
});

/**
 * POST /auth/logout
 * Stateless JWT – just an acknowledgement.
 */
exports.logout = asyncHandler(async (req, res) => {
  res.json({ message: 'Logged out' });
});

/**
 * PATCH /auth/me
 * Update own profile.
 */
exports.updateMe = asyncHandler(async (req, res) => {
  const { full_name, password } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (full_name !== undefined) user.full_name = full_name;
  if (password) {
    if (password.length < 8) return res.status(400).json({ error: 'Password too short' });
    user.password = password;
  }

  await user.save();
  res.json({ user: user.toSafeObject() });
});