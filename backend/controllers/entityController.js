const asyncHandler = require('express-async-handler');
const multer = require('multer');
const path = require('path');
const entityService = require('../services/entityService');

// ─── Multer setup ─────────────────────────────────────────────────────────────

const uploadDir = process.env.UPLOAD_DIR || './uploads';
const maxSizeMB = parseInt(process.env.MAX_FILE_SIZE_MB || '20', 10);

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: maxSizeMB * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.json', '.csv', '.xlsx', '.xls'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) return cb(null, true);
    cb(new Error(`File type not allowed. Allowed: ${allowed.join(', ')}`));
  },
}).single('file');

// ─── Scope helpers ────────────────────────────────────────────────────────────

function getScope(req) {
  return {
    appId: req.app44.appId,
    // projectId can come from URL param, header, or body
    projectId:
      req.params.projectId ||
      req.headers['x-project-id'] ||
      req.query.projectId ||
      null,
    entityName: req.params.entityName,
    user: req.user || null,
  };
}

// ─── Controllers ──────────────────────────────────────────────────────────────

/**
 * GET /api/apps/:appId/entities/:entityName
 * List all records (optional ?sort=&limit=).
 */
exports.list = asyncHandler(async (req, res) => {
  const scope = getScope(req);
  const { sort, limit } = req.query;
  const records = await entityService.list({ ...scope, sortBy: sort, limit: parseInt(limit || '500') });
  res.json(records);
});

/**
 * GET /api/apps/:appId/entities/:entityName/filter
 * Filter by query params (all non-reserved params become the filter).
 */
exports.filter = asyncHandler(async (req, res) => {
  const scope = getScope(req);
  const { sort, limit, projectId, appId, ...filter } = req.query;

  // Support JSON-encoded filter in body (POST) or query params (GET)
  const filterObj = req.body?.filter || filter;
  //  console.log("MRTPOEINSLKFJSHEIRUMMM---filterObj",filterObj)
  //  console.log("scope---filterObj",scope)

  const records = await entityService.filter({
    ...scope,
    filter: filterObj,
    sortBy: sort,
    limit: parseInt(limit || '500'),
  });
  res.json(records);
});

/**
 * POST /api/apps/:appId/entities/:entityName/filter
 * Same as GET filter but body: { filter, sort, limit }.
 */
exports.filterPost = asyncHandler(async (req, res) => {
  const scope = getScope(req);
  const { filter = {}, sort, limit } = req.body || {};

   console.log("MRTPOEINSLKFJSHEIRUMMM---filterObj",req.body)
   console.log("scope---filterObj",scope)

  const records = await entityService.filter({
    ...scope,
    filter,
    sortBy: sort,
    limit: parseInt(limit || '500'),
  });
  res.json(records);
});

/**
 * GET /api/apps/:appId/entities/:entityName/:id
 */
exports.getOne = asyncHandler(async (req, res) => {
  const scope = getScope(req);
  const record = await entityService.get({ ...scope, id: req.params.id });
  res.json(record);
});

/**
 * POST /api/apps/:appId/entities/:entityName
 * Body: entity data object.
 */
exports.create = asyncHandler(async (req, res) => {
  const scope = getScope(req);
  const record = await entityService.create({ ...scope, data: req.body });
  res.status(201).json(record);
});

/**
 * PATCH /api/apps/:appId/entities/:entityName/:id
 * Body: partial entity data.
 */
exports.update = asyncHandler(async (req, res) => {
  const scope = getScope(req);
  const record = await entityService.update({ ...scope, id: req.params.id, data: req.body });
  res.json(record);
});

/**
 * DELETE /api/apps/:appId/entities/:entityName/:id
 */
exports.delete = asyncHandler(async (req, res) => {
  const scope = getScope(req);
  const result = await entityService.delete({ ...scope, id: req.params.id });
  res.json(result);
});

/**
 * POST /api/apps/:appId/entities/:entityName/update-many
 * Body: { query, data }
 */
exports.updateMany = asyncHandler(async (req, res) => {
  const scope = getScope(req);
  const { query = {}, data = {} } = req.body;
  const result = await entityService.updateMany({ ...scope, filter: query, updateData: data });
  res.json(result);
});

/**
 * POST /api/apps/:appId/entities/:entityName/bulk-update
 * Body: { records: [{ id, ...fields }] }
 */
exports.bulkUpdate = asyncHandler(async (req, res) => {
  const scope = getScope(req);
  const { records } = req.body;
  if (!Array.isArray(records)) return res.status(400).json({ error: 'records must be an array' });
  const result = await entityService.bulkUpdate({ ...scope, records });
  res.json(result);
});

/**
 * POST /api/apps/:appId/entities/:entityName/import
 * Multipart: field `file` (JSON, CSV, XLSX).
 */
exports.importEntities = (req, res, next) => {
  upload(req, res, async (err) => {
    if (err) return next(Object.assign(err, { statusCode: 400 }));
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const scope = getScope(req);
    try {
      const result = await entityService.importEntities({
        ...scope,
        filePath: req.file.path,
        fileOriginalName: req.file.originalname,
      });
      res.json(result);
    } catch (e) {
      next(e);
    }
  });
};

/**
 * GET /api/apps/:appId/entities/:entityName/subscribe
 * Server-Sent Events stream.
 */
exports.subscribe = asyncHandler(async (req, res) => {
  const { appId, entityName } = getScope(req);

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  // Keep-alive ping every 25s
  const ping = setInterval(() => res.write(': ping\n\n'), 25000);

  // Attach to the Socket.IO room for this entity so we can forward events
  // (events are emitted by entityService via the global `io` object)
  const room = `${appId}:${entityName}`;
  const io = req.app.get('io');

  const handler = (event) => {
    res.write(`data: ${JSON.stringify(event)}\n\n`);
  };

  if (io) io.on(room, handler);

  req.on('close', () => {
    clearInterval(ping);
    if (io) io.off(room, handler);
  });
});