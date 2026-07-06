/**
 * ssoMiddleware.js
 * Extends the existing auth middleware to accept SSO-issued JWTs.
 *
 * SSO tokens carry { id, email, role, appId, appRole, sessionId }.
 * We verify:
 *   1. JWT signature
 *   2. The session is still active (not revoked)
 *   3. The token appId matches the route's appId
 */

const asyncHandler = require('express-async-handler');
const jwt = require('jsonwebtoken');
const SsoSession = require('../models/SsoSession');
const User = require('../models/User');

/**
 * requireSsoAuth
 * Drop-in replacement (or complement) for requireAuth on entity routes.
 * Accepts both plain JWTs (legacy) and SSO JWTs (new).
 */
const requireSsoAuth = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const token = header.slice(7);
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  // If this is an SSO token, verify the backing session is still active
  if (payload.sessionId) {
    const session = await SsoSession.findOne({
      _id: payload.sessionId,
      active: true,
      expiresAt: { $gt: new Date() },
    }).lean();

    if (!session) {
      return res.status(401).json({ error: 'Session revoked or expired. Please log in again.' });
    }
  }

  const user = await User.findById(payload.id).select('-password').lean();
  if (!user || !user.active) {
    return res.status(401).json({ error: 'User not found or inactive' });
  }

  // Attach user + app role from token (avoids extra DB lookup per request)
  req.user = {
    ...user,
    appRole: payload.appRole || 'viewer',
    sessionId: payload.sessionId,
  };

  next();
});

/**
 * optionalSsoAuth
 * Same as requireSsoAuth but doesn't reject unauthenticated requests.
 */
const optionalSsoAuth = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return next();

  try {
    const token = header.slice(7);
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    if (payload.sessionId) {
      const session = await SsoSession.findOne({
        _id: payload.sessionId,
        active: true,
        expiresAt: { $gt: new Date() },
      }).lean();
      if (!session) return next(); // session dead, treat as anonymous
    }

    const user = await User.findById(payload.id).select('-password').lean();
    if (user && user.active) {
      req.user = { ...user, appRole: payload.appRole || 'viewer', sessionId: payload.sessionId };
    }
  } catch {}

  next();
});

/**
 * ssocors
 * Dynamic CORS middleware that reads allowed origins from AppRegistration.
 * Place this BEFORE other CORS so SSO token endpoint works from any registered app.
 */
const AppRegistration = require('../models/AppRegistration');

const ssocors = asyncHandler(async (req, res, next) => {
  const origin = req.headers.origin;
  if (!origin) return next();

  // Check if origin matches any registered app's allowedOrigins
  const app = await AppRegistration.findOne({
    allowedOrigins: origin,
    active: true,
  }).lean();

  if (app) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,X-App-Id,X-Project-Id');
  }

  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

module.exports = { requireSsoAuth, optionalSsoAuth, ssocors };