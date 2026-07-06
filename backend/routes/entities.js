const router = require('express').Router({ mergeParams: true });
const entityController = require('../controllers/entityController');
const {
  requireAuth,
  optionalAuth,
  resolveApp,
  requireAppAccess,
  requireApiKey,
} = require('../middleware/auth');

/**
 * Route structure (mounted at /api/apps/:appId):
 *
 *   GET    /entities/:entityName                  → list
 *   GET    /entities/:entityName/filter           → filter (query params)
 *   POST   /entities/:entityName/filter           → filter (body)
 *   GET    /entities/:entityName/:id              → get one
 *   POST   /entities/:entityName                  → create
 *   PATCH  /entities/:entityName/:id              → update
 *   DELETE /entities/:entityName/:id              → delete
 *   POST   /entities/:entityName/update-many      → updateMany
 *   POST   /entities/:entityName/bulk-update      → bulkUpdate
 *   POST   /entities/:entityName/import           → import file
 *   GET    /entities/:entityName/subscribe        → SSE
 *
 * Project-scoped variants (data isolated per project):
 *   Same routes under /projects/:projectId/entities/:entityName
 */

// Auth: accept either JWT or API key
router.use(requireApiKey);   // sets req.app44 if api key present
router.use(optionalAuth);    // sets req.user if JWT present

// Ensure app context (from URL param :appId set by parent router)
router.use(resolveApp);

// ── Entity routes ─────────────────────────────────────────────────────────────

function entityRoutes(base) {
  const r = require('express').Router({ mergeParams: true });

  r.get('/', entityController.list);
  r.get('/filter', entityController.filter);
  r.post('/filter', entityController.filterPost);
  r.get('/subscribe', entityController.subscribe);
  r.post('/update-many', requireAuth, entityController.updateMany);
  r.post('/bulk-update', requireAuth, entityController.bulkUpdate);
  r.post('/import', requireAuth, entityController.importEntities);
  r.get('/:id', entityController.getOne);
  r.post('/', requireAuth, entityController.create);
  r.patch('/:id', requireAuth, entityController.update);
  r.delete('/:id', requireAuth, entityController.delete);

  return r;
}

// App-global entities (no projectId)
router.use('/entities/:entityName', entityRoutes());

// Project-scoped entities – projectId comes from URL
router.use('/projects/:projectId/entities/:entityName', entityRoutes());

module.exports = router;