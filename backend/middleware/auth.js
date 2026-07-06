const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const App = require('../models/App');

/**
 * requireAuth
 * Verifies a Bearer JWT token and attaches req.user.
 */
const requireAuth = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const token = header.slice(7);
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET || 'Telabora2025');
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  const user = await User.findById(payload.id).select('-password');
  if (!user || !user.active) {
    return res.status(401).json({ error: 'User not found or inactive' });
  }

  req.user = user;
  next();
});

/**
 * optionalAuth
 * Same as requireAuth but does NOT reject if no token – used for
 * public-read entities.
 */
const optionalAuth = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return next();
  try {
    const token = header.slice(7);
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'Telabora2025');
    const user = await User.findById(payload.id).select('-password');
    if (user && user.active) req.user = user;
  } catch {}
  next();
});

/**
 * requireAppAccess(minRole)
 * Must be placed AFTER resolveApp. Ensures req.user has at least `minRole`
 * in req.app44 (the App document).
 * Roles hierarchy: viewer < editor < admin
 */
const ROLE_RANK = { viewer: 0, editor: 1, admin: 2 };

const requireAppAccess = (minRole = 'viewer') =>
  asyncHandler(async (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Authentication required' });
    if (!req.app44) return res.status(400).json({ error: 'App context missing' });

    // Platform-wide admin can do anything
    if (req.user.role === 'admin') return next();

    const access = req.user.appAccess?.find(a => a.appId === req.app44.appId);
    if (!access) return res.status(403).json({ error: 'No access to this app' });

    if ((ROLE_RANK[access.role] ?? -1) < (ROLE_RANK[minRole] ?? 0)) {
      return res.status(403).json({ error: `Requires at least '${minRole}' role` });
    }

    req.userAppRole = access.role;
    next();
  });

/**
 * resolveApp
 * Reads appId from:  req.params.appId  or  X-App-Id header  or  query.appId
 * Attaches the App document as req.app44.
 */
const resolveApp = asyncHandler(async (req, res, next) => {
  const appId =
    req.params.appId ||
    req.headers['x-app-id'] ||
    req.query.appId;

  if (!appId) return res.status(400).json({ error: 'appId is required' });

  const app = await App.findOne({ appId, active: true });
  if (!app) return res.status(404).json({ error: `App '${appId}' not found` });

  req.app44 = app;
  next();
});

/**
 * requireApiKey
 * Alternative to JWT: accepts x-api-key header.
 * Sets req.app44 from the matching app.
 */
const requireApiKey = asyncHandler(async (req, res, next) => {
  const key = req.headers['x-api-key'];
  if (!key) return next(); // fall through to JWT auth

  const app = await App.findOne({ 'apiKeys.key': key, active: true });
  if (!app) return res.status(401).json({ error: 'Invalid API key' });

  req.app44 = app;
  req.apiKeyAuth = true;
  next();
});

/**
 * requirePlatformAdmin
 * Only users with role=admin (platform-wide) can proceed.
 */
const requirePlatformAdmin = asyncHandler(async (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Platform admin required' });
  }
  next();
});

module.exports = {
  requireAuth,
  optionalAuth,
  resolveApp,
  requireAppAccess,
  requireApiKey,
  requirePlatformAdmin,
};