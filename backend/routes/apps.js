const router = require('express').Router();
const appController = require('../controllers/appController');
const {
  requireAuth,
  resolveApp,
  requireAppAccess,
  requirePlatformAdmin,
} = require('../middleware/auth');

// ── All routes require authentication ────────────────────────────────────────
router.use(requireAuth);

// ── Platform-level ───────────────────────────────────────────────────────────
router.get('/', appController.listApps);
router.post('/', appController.createApp);

// ── App-specific (resolveApp first) ──────────────────────────────────────────
router.use('/:appId', resolveApp);

router.get('/:appId', requireAppAccess('viewer'), appController.getApp);
router.patch('/:appId', requireAppAccess('admin'), appController.updateApp);
router.delete('/:appId', requirePlatformAdmin, appController.deleteApp);

// API keys
router.post('/:appId/api-keys', requireAppAccess('admin'), appController.generateApiKey);
router.delete('/:appId/api-keys/:key', requireAppAccess('admin'), appController.revokeApiKey);

// Entity schemas
router.get('/:appId/schemas', requireAppAccess('viewer'), appController.listSchemas);
router.put('/:appId/schemas/:entityName', requireAppAccess('admin'), appController.upsertSchema);
router.post('/:appId/deploy', requireAppAccess('admin'), appController.deploySchemas);

// User access
router.post('/:appId/users', requireAppAccess('admin'), appController.grantAccess);

module.exports = router;