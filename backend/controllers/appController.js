const asyncHandler = require('express-async-handler');
const { v4: uuidv4 } = require('uuid');
const App = require('../models/App');
const User = require('../models/User');
const EntitySchema = require('../models/EntitySchema');
const EntityRecord = require('../models/EntityRecord');

/**
 * POST /apps
 * Create a new App (platform admin or any authenticated user).
 * Body: { name, description?, appId? }
 */
exports.createApp = asyncHandler(async (req, res) => {
  const { name, description, appId: requestedId } = req.body;
  if (!name) return res.status(400).json({ error: 'name is required' });

  const appId = requestedId || uuidv4().replace(/-/g, '').slice(0, 24);
  const apiKey = uuidv4().replace(/-/g, '');

  const app = await App.create({
    appId,
    name,
    description,
    ownerId: req.user._id,
    apiKeys: [{ key: apiKey, label: 'default' }],
  });

  // Give the creator admin access
  await User.findByIdAndUpdate(req.user._id, {
    $push: { appAccess: { appId, role: 'admin' } },
  });

  res.status(201).json({ app, defaultApiKey: apiKey });
});

/**
 * GET /apps
 * List apps accessible to the current user.
 */
exports.listApps = asyncHandler(async (req, res) => {
  let query = {};
  if (req.user.role !== 'admin') {
    const appIds = (req.user.appAccess || []).map(a => a.appId);
    query = { appId: { $in: appIds } };
  }
  const apps = await App.find(query).sort({ createdAt: -1 });
  res.json({ apps });
});

/**
 * GET /apps/:appId
 */
exports.getApp = asyncHandler(async (req, res) => {
  res.json({ app: req.app44 });
});

/**
 * PATCH /apps/:appId
 * Body: { name?, description?, settings? }
 */
exports.updateApp = asyncHandler(async (req, res) => {
  const { name, description, settings } = req.body;
  const app = req.app44;

  if (name) app.name = name;
  if (description !== undefined) app.description = description;
  if (settings) app.settings = { ...app.settings, ...settings };
  await app.save();

  res.json({ app });
});

/**
 * DELETE /apps/:appId  (platform admin only)
 */
exports.deleteApp = asyncHandler(async (req, res) => {
  const { appId } = req.app44;
  await App.deleteOne({ appId });
  await EntityRecord.deleteMany({ appId });
  await EntitySchema.deleteMany({ appId });
  res.json({ message: `App '${appId}' deleted` });
});

/**
 * POST /apps/:appId/api-keys
 * Generate a new API key for an app.
 */
exports.generateApiKey = asyncHandler(async (req, res) => {
  const { label } = req.body;
  const key = uuidv4().replace(/-/g, '');
  req.app44.apiKeys.push({ key, label: label || 'key-' + Date.now() });
  await req.app44.save();
  res.status(201).json({ key, label });
});

/**
 * DELETE /apps/:appId/api-keys/:key
 */
exports.revokeApiKey = asyncHandler(async (req, res) => {
  const { key } = req.params;
  req.app44.apiKeys = req.app44.apiKeys.filter(k => k.key !== key);
  await req.app44.save();
  res.json({ message: 'API key revoked' });
});

// ─── Entity Schema management ─────────────────────────────────────────────────

/**
 * PUT /apps/:appId/schemas/:entityName
 * Upsert the JSON schema for an entity (used when deploying a base44 project).
 * Body: { schema, rls? }
 */
exports.upsertSchema = asyncHandler(async (req, res) => {
  const { entityName } = req.params;
  const { schema, rls } = req.body;

  const doc = await EntitySchema.findOneAndUpdate(
    { appId: req.app44.appId, entityName },
    { appId: req.app44.appId, entityName, schema: schema || {}, rls: rls || {} },
    { upsert: true, new: true }
  );

  res.json({ schema: doc });
});

/**
 * GET /apps/:appId/schemas
 * List all entity schemas for an app.
 */
exports.listSchemas = asyncHandler(async (req, res) => {
  const schemas = await EntitySchema.find({ appId: req.app44.appId });
  res.json({ schemas });
});

/**
 * POST /apps/:appId/deploy
 * Bulk-register schemas from a base44 app.json `entities` section.
 * Body: { entities: { EntityName: { schema, rls } } }
 */
exports.deploySchemas = asyncHandler(async (req, res) => {
  const { entities } = req.body;
  if (!entities || typeof entities !== 'object') {
    return res.status(400).json({ error: 'entities object is required' });
  }

  const results = [];
  for (const [entityName, def] of Object.entries(entities)) {
    const doc = await EntitySchema.findOneAndUpdate(
      { appId: req.app44.appId, entityName },
      { appId: req.app44.appId, entityName, schema: def.schema || def, rls: def.rls || {} },
      { upsert: true, new: true }
    );
    results.push({ entityName, id: doc._id });
  }

  res.json({ deployed: results.length, schemas: results });
});

// ─── User access management ───────────────────────────────────────────────────

/**
 * POST /apps/:appId/users
 * Grant a user access to this app.
 * Body: { email, role }
 */
exports.grantAccess = asyncHandler(async (req, res) => {
  const { email, role = 'viewer' } = req.body;
  const user = await User.findOne({ email: email?.toLowerCase() });
  if (!user) return res.status(404).json({ error: 'User not found' });

  const existing = user.appAccess?.find(a => a.appId === req.app44.appId);
  if (existing) {
    existing.role = role;
  } else {
    user.appAccess = user.appAccess || [];
    user.appAccess.push({ appId: req.app44.appId, role });
  }

  await user.save({ validateBeforeSave: false });
  res.json({ message: `Access granted to ${email} as ${role}` });
});