const router = require('express').Router();
const ssoController = require('../controllers/ssoController');
const { requireAuth, requirePlatformAdmin } = require('../middleware/auth');

// ── Public SSO flow ───────────────────────────────────────────────────────────
router.post('/login', ssoController.login);
router.post('/logout', ssoController.logout);
router.post('/logout-all', ssoController.logoutAll);
router.get('/me', ssoController.me);

// OAuth2-style authorization code flow
router.get('/auth', ssoController.authorize);         // step 1: redirect
router.post('/token', ssoController.token);           // step 2: exchange code

// Launcher (user-facing)
router.get('/launcher', ssoController.launcher);

// Session management (user-facing)
router.get('/sessions', ssoController.listSessions);
router.delete('/sessions/:sessionId', ssoController.revokeSession);

// ── App registration (platform admin only) ────────────────────────────────────
router.use('/apps', requireAuth, requirePlatformAdmin);
router.post('/apps', ssoController.registerApp);
router.get('/apps', ssoController.listRegisteredApps);
router.patch('/apps/:appId', ssoController.updateRegisteredApp);

module.exports = router;