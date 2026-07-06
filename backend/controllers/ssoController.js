/**
 * ssoController.js
 * HTTP handlers for the SSO portal and authorization code flow.
 */

const asyncHandler = require('express-async-handler');
const ssoService = require('../services/ssoService');
const AppRegistration = require('../models/AppRegistration');
const User = require('../models/User');

const COOKIE_NAME = process.env.SSO_COOKIE_NAME || 'sso_session';
const COOKIE_DOMAIN = process.env.SSO_COOKIE_DOMAIN || undefined; // e.g. ".yourplatform.com"
const COOKIE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function sessionCookieOptions(maxAge = COOKIE_TTL_MS) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    domain: COOKIE_DOMAIN,
    path: '/',
    maxAge,
  };
}

// ─── Auth (SSO portal login / logout) ────────────────────────────────────────

/**
 * POST /sso/login
 * Body: { email, password }
 * Creates a platform-wide session, sets the SSO cookie.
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

  const sessionToken = await ssoService.createSession(user._id, {
    ipAddress: req.ip,
    userAgent: req.headers['user-agent'],
  });

  res.cookie(COOKIE_NAME, sessionToken, sessionCookieOptions());

  res.json({
    message: 'Logged in',
    user: {
      id: user._id.toString(),
      email: user.email,
      full_name: user.full_name,
      role: user.role,
    },
  });
});

/**
 * POST /sso/logout
 * Destroys the current SSO session and clears the cookie.
 */
exports.logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.[COOKIE_NAME];
  if (token) {
    await ssoService.destroySession(token);
  }
  res.clearCookie(COOKIE_NAME, sessionCookieOptions(0));
  res.json({ message: 'Logged out' });
});

/**
 * POST /sso/logout-all
 * Destroys ALL sessions for the current user (logged in on every device).
 */
exports.logoutAll = asyncHandler(async (req, res) => {
  const token = req.cookies?.[COOKIE_NAME];
  const result = await ssoService.resolveSession(token);
  if (result) {
    await ssoService.destroyAllSessions(result.user._id);
  }
  res.clearCookie(COOKIE_NAME, sessionCookieOptions(0));
  res.json({ message: 'Logged out from all devices' });
});

/**
 * GET /sso/me
 * Returns the current user from the SSO session cookie.
 */
exports.me = asyncHandler(async (req, res) => {
  const token = req.cookies?.[COOKIE_NAME];
  const result = await ssoService.resolveSession(token);
  if (!result) return res.status(401).json({ error: 'No active session' });

  const apps = await ssoService.getLauncherApps(result.user._id);

  res.json({
    user: {
      id: result.user._id.toString(),
      email: result.user.email,
      full_name: result.user.full_name,
      role: result.user.role,
      appAccess: result.user.appAccess,
    },
    sessionExpiresAt: result.session.expiresAt,
    grantedApps: result.session.grantedApps,
    launcherApps: apps,
  });
});

// ─── Authorization Code flow ──────────────────────────────────────────────────

/**
 * GET /sso/auth?appId=...&redirect_uri=...&code_challenge=...&state=...
 *
 * Called by an app that wants SSO.
 * - If user has a valid session → issue code and redirect immediately.
 * - If not → redirect to the login page with all params preserved.
 */
exports.authorize = asyncHandler(async (req, res) => {
  const { appId, redirect_uri, code_challenge, state } = req.query;

  if (!appId || !redirect_uri) {
    return res.status(400).json({ error: 'appId and redirect_uri are required' });
  }

  const token = req.cookies?.[COOKIE_NAME];
  const sessionResult = await ssoService.resolveSession(token);

  if (!sessionResult) {
    // Not logged in → send to SSO login page, preserve all params
    const loginUrl = new URL('/sso/portal', `${req.protocol}://${req.get('host')}`);
    loginUrl.searchParams.set('appId', appId);
    loginUrl.searchParams.set('redirect_uri', redirect_uri);
    if (code_challenge) loginUrl.searchParams.set('code_challenge', code_challenge);
    if (state) loginUrl.searchParams.set('state', state);
    loginUrl.searchParams.set('next', 'authorize'); // signal: after login, continue the flow
    return res.redirect(302, loginUrl.toString());
  }

  // Already logged in → generate auth code and redirect
  const code = await ssoService.generateAuthCode(
    token,
    appId,
    redirect_uri,
    code_challenge
  );

  const redirectUrl = new URL(redirect_uri);
  redirectUrl.searchParams.set('code', code);
  if (state) redirectUrl.searchParams.set('state', state);

  res.redirect(302, redirectUrl.toString());
});

/**
 * POST /sso/token
 * Body: { code, appId, redirect_uri, code_verifier?, grant_type }
 *   OR: { refresh_token, appId, grant_type: 'refresh_token' }
 *
 * Returns: { accessToken, refreshToken, expiresIn, user }
 */
exports.token = asyncHandler(async (req, res) => {
  const { grant_type = 'authorization_code' } = req.body;

  if (grant_type === 'refresh_token') {
    const { refresh_token, appId } = req.body;
    if (!refresh_token || !appId) {
      return res.status(400).json({ error: 'refresh_token and appId required' });
    }
    const result = await ssoService.refreshAccessToken(refresh_token, appId);
    return res.json(result);
  }

  // authorization_code
  const { code, appId, redirect_uri, code_verifier } = req.body;
  if (!code || !appId || !redirect_uri) {
    return res.status(400).json({ error: 'code, appId and redirect_uri required' });
  }

  const result = await ssoService.exchangeCodeForTokens(code, appId, redirect_uri, code_verifier);
  res.json(result);
});

// ─── Launcher ──────────────────────────────────────────────────────────────────

/**
 * GET /sso/launcher
 * Returns apps available to the current user (for the launcher portal).
 */
exports.launcher = asyncHandler(async (req, res) => {
  const token = req.cookies?.[COOKIE_NAME];
  const result = await ssoService.resolveSession(token);
  if (!result) return res.status(401).json({ error: 'Not authenticated' });

  const apps = await ssoService.getLauncherApps(result.user._id);
  res.json({ apps });
});

// ─── Sessions management ───────────────────────────────────────────────────────

/**
 * GET /sso/sessions
 * List all active sessions for the current user.
 */
exports.listSessions = asyncHandler(async (req, res) => {
  const token = req.cookies?.[COOKIE_NAME];
  const result = await ssoService.resolveSession(token);
  if (!result) return res.status(401).json({ error: 'Not authenticated' });

  const sessions = await ssoService.getUserSessions(result.user._id);
  res.json({ sessions });
});

/**
 * DELETE /sso/sessions/:sessionId
 * Revoke a specific session (e.g. "log out that other device").
 */
exports.revokeSession = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const token = req.cookies?.[COOKIE_NAME];
  const result = await ssoService.resolveSession(token);
  if (!result) return res.status(401).json({ error: 'Not authenticated' });

  const SsoSession = require('../models/SsoSession');
  await SsoSession.updateOne(
    { _id: sessionId, userId: result.user._id },
    { active: false }
  );
  res.json({ message: 'Session revoked' });
});

// ─── App registration (admin) ──────────────────────────────────────────────────

/**
 * POST /sso/apps
 * Register an app for SSO participation.
 */
exports.registerApp = asyncHandler(async (req, res) => {
  const {
    appId, displayName, description, iconUrl, category, tags,
    allowedRedirectUris, postLogoutRedirectUris, allowedOrigins,
    showInLauncher, launcherUrl, accessPolicy, sortOrder,
  } = req.body;

  if (!appId || !displayName || !allowedRedirectUris?.length) {
    return res.status(400).json({ error: 'appId, displayName and allowedRedirectUris required' });
  }

  const doc = await AppRegistration.findOneAndUpdate(
    { appId },
    {
      appId, displayName, description, iconUrl, category, tags: tags || [],
      allowedRedirectUris, postLogoutRedirectUris: postLogoutRedirectUris || [],
      allowedOrigins: allowedOrigins || [],
      showInLauncher: showInLauncher !== false,
      launcherUrl: launcherUrl || '',
      accessPolicy: accessPolicy || { type: 'public' },
      sortOrder: sortOrder || 0,
      active: true,
    },
    { upsert: true, new: true }
  );

  res.status(201).json({ app: doc });
});

/**
 * GET /sso/apps
 * List all registered SSO apps (admin view).
 */
exports.listRegisteredApps = asyncHandler(async (req, res) => {
  const apps = await AppRegistration.find({ active: true }).sort({ sortOrder: 1 });
  res.json({ apps });
});

/**
 * PATCH /sso/apps/:appId
 */
exports.updateRegisteredApp = asyncHandler(async (req, res) => {
  const app = await AppRegistration.findOneAndUpdate(
    { appId: req.params.appId },
    req.body,
    { new: true }
  );
  if (!app) return res.status(404).json({ error: 'App not found' });
  res.json({ app });
});