/**
 * entityService.js
 * Core business logic for entity CRUD.
 * All operations are scoped to (appId, projectId, entityName).
 */

const EntityRecord = require('../models/EntityRecord');
const EntitySchema = require('../models/EntitySchema');
const { v4: uuidv4 } = require('uuid');
const XLSX = require('xlsx');
const fs = require('fs');
const rt = require('../utils/realtimeEmitter');

// ─── Query builder ────────────────────────────────────────────────────────────

/**
 * Build a Mongo $match query from a base44-style filter object.
 * All fields live inside `data.*`.
 *
 * Supports:
 *   { field: value }          → exact match
 *   { field: [v1, v2] }       → $in
 *   { $or: [...] }            → $or
 *   { field: { $gt: n } }     → pass-through operators
 */
// function buildDataQuery(filter = {}) {
//   const query = {};

//   for (const [key, value] of Object.entries(filter)) {
//     if (key === '$or' && Array.isArray(value)) {
//       query.$or = value.map(buildDataQuery);
//       continue;
//     }
//     if (key === '$and' && Array.isArray(value)) {
//       query.$and = value.map(buildDataQuery);
//       continue;
//     }

//     const mongoKey = `data.${key}`;

//     if (value === null || value === undefined) {
//       query[mongoKey] = null;
//     } else if (Array.isArray(value)) {
//       query[mongoKey] = { $in: value };
//     } else if (typeof value === 'object' && !Array.isArray(value)) {
//       // Pass-through Mongo operators like { $gt: 5 }
//       query[mongoKey] = value;
//     } else {
//       query[mongoKey] = value;
//     }
//   }

//   return query;
// }
/**
 * Build a Mongo $match query from a base44-style filter object.
 * All fields live inside `data.*` EXCEPT for special fields like 'id'.
 *
 * Supports:
 *   { id: "value" }           → uses _id at top level
 *   { field: value }          → exact match inside data
 *   { field: [v1, v2] }       → $in inside data
 *   { $or: [...] }            → $or
 *   { field: { $gt: n } }     → pass-through operators
 */
function buildDataQuery(filter = {}) {
  const query = {};

  for (const [key, value] of Object.entries(filter)) {
    // Handle special operators at top level
    if (key === '$or' && Array.isArray(value)) {
      query.$or = value.map(buildDataQuery);
      continue;
    }
    if (key === '$and' && Array.isArray(value)) {
      query.$and = value.map(buildDataQuery);
      continue;
    }

    // Handle 'id' field specially - map to _id at root level
    if (key === 'id') {
      if (typeof value === 'string') {
        query._id = value;
      } else if (Array.isArray(value)) {
        query._id = { $in: value };
      }
      continue;
    }

    // Handle 'created_date' mapping
    if (key === 'created_date') {
      const mongoKey = 'createdAt';
      if (value === null || value === undefined) {
        query[mongoKey] = null;
      } else if (Array.isArray(value)) {
        query[mongoKey] = { $in: value };
      } else if (typeof value === 'object' && !Array.isArray(value)) {
        query[mongoKey] = value;
      } else {
        query[mongoKey] = value;
      }
      continue;
    }

    // Handle 'updated_date' mapping
    if (key === 'updated_date') {
      const mongoKey = 'updatedAt';
      if (value === null || value === undefined) {
        query[mongoKey] = null;
      } else if (Array.isArray(value)) {
        query[mongoKey] = { $in: value };
      } else if (typeof value === 'object' && !Array.isArray(value)) {
        query[mongoKey] = value;
      } else {
        query[mongoKey] = value;
      }
      continue;
    }

    // Handle 'created_by' mapping
    if (key === 'created_by') {
      const mongoKey = 'createdBy';
      if (value === null || value === undefined) {
        query[mongoKey] = null;
      } else if (Array.isArray(value)) {
        query[mongoKey] = { $in: value };
      } else if (typeof value === 'object' && !Array.isArray(value)) {
        query[mongoKey] = value;
      } else {
        query[mongoKey] = value;
      }
      continue;
    }

    // All other fields go inside data.*
    const mongoKey = `data.${key}`;

    if (value === null || value === undefined) {
      query[mongoKey] = null;
    } else if (Array.isArray(value)) {
      query[mongoKey] = { $in: value };
    } else if (typeof value === 'object' && !Array.isArray(value)) {
      // Pass-through Mongo operators like { $gt: 5 }
      query[mongoKey] = value;
    } else {
      query[mongoKey] = value;
    }
  }

  return query;
}


/**
 * Convert a base44 sort string ("-created_date") to a Mongo sort object.
 * Special fields `created_date` / `updated_date` map to `createdAt` / `updatedAt`.
 */
function buildSort(sortStr) {
  if (!sortStr) return { createdAt: -1 };

  const desc = sortStr.startsWith('-');
  const field = desc ? sortStr.slice(1) : sortStr;
  const dir = desc ? -1 : 1;

  if (field === 'created_date') return { createdAt: dir };
  if (field === 'updated_date') return { updatedAt: dir };
  return { [`data.${field}`]: dir };
}

// ─── RLS evaluator ───────────────────────────────────────────────────────────

/**
 * Evaluate a base44-style RLS rule against (user, operation).
 * Returns true if access is GRANTED.
 *
 * Supported rule shapes (mirrors base44 rls config):
 *   {}                                      → always allow
 *   { created_by: "{{user.email}}" }        → owner only
 *   { user_condition: { role: "admin" } }   → app-admin only
 *   { $or: [...rules] }                     → any rule matches
 */
function rlsAllows(rule, user, record) {
  if (!rule || Object.keys(rule).length === 0) return true;

  if (rule.$or) return rule.$or.some(r => rlsAllows(r, user, record));
  if (rule.$and) return rule.$and.every(r => rlsAllows(r, user, record));

  if (rule.user_condition) {
    if (!user) return false;
    const { role } = rule.user_condition;
    if (role === 'admin' && (user.role === 'admin' || user.appRole === 'admin')) return true;
    return false;
  }

  if (rule.created_by === '{{user.email}}') {
    if (!user) return false;
    return record?.createdBy === user.email;
  }

  return true;
}

/**
 * Add an RLS filter to a Mongo query for read operations.
 * Returns extra query conditions based on the read rule.
 */
function buildRlsReadFilter(readRule, user) {
  if (!readRule || Object.keys(readRule).length === 0) return {};

  if (readRule.$or) {
    const conditions = readRule.$or.map(r => buildRlsReadFilter(r, user)).filter(c => Object.keys(c).length > 0);
    return conditions.length ? { $or: conditions } : {};
  }

  if (readRule.user_condition?.role === 'admin') {
    if (!user || (user.role !== 'admin' && user.appRole !== 'admin')) {
      // Non-admin: they must own the record
      return user ? { createdBy: user.email } : { createdBy: '__never__' };
    }
    return {};
  }

  if (readRule.created_by === '{{user.email}}') {
    if (!user) return { createdBy: '__never__' };
    return { createdBy: user.email };
  }

  return {};
}

// ─── Service methods ──────────────────────────────────────────────────────────

const entityService = {

  /**
   * List all records of an entity (with optional sort + limit).
   */
  async list({ appId, projectId = null, entityName, sortBy, limit = 500, user }) {
    const schemaDef = await EntitySchema.findOne({ appId, entityName });
    const rlsFilter = buildRlsReadFilter(schemaDef?.rls?.read, user);

    const query = { appId, entityName, deleted: false, ...rlsFilter };
    if (user?.email) query.createdBy = user.email; //

    if (projectId !== undefined) query.projectId = projectId;

    const records = await EntityRecord.find(query)
      .sort(buildSort(sortBy))
      .limit(Math.min(limit, 1000))
      .lean();

    return records.map(r => entityToBase44(r));
  },

  /**
   * Filter records by a query object.
   */
  async filter({ appId, projectId = null, entityName, filter = {}, sortBy, limit = 500, user }) {
    
    const schemaDef = await EntitySchema.findOne({ appId, entityName });
    const rlsFilter = buildRlsReadFilter(schemaDef?.rls?.read, user);

    const dataFilter = buildDataQuery(filter);
    const query = { appId, entityName, deleted: false, ...rlsFilter, ...dataFilter };
    if (user?.email) query.createdBy = user.email;

    if (projectId !== undefined) query.projectId = projectId;

  
  //   // Only add projectId to query if it exists (not null or undefined)
  // if (projectId !== null && projectId !== undefined) {
  //   query.projectId = projectId;
  // }

   // Remove projectId from query if it's null or undefined
  // if (projectId === null || projectId === undefined) {
    delete query.projectId;
  // }
  //  else {
  //   query.projectId = projectId;
  // }

   console.log("MRTPOEINSLKFJSHEIRUMMM---query---",query)

    const records = await EntityRecord.find(query)
      .sort(buildSort(sortBy))
      .limit(Math.min(limit, 1000))
      .lean();

    return records.map(r => entityToBase44(r));
  },

  /**
   * Get a single record by id.
   */
  async get({ appId, entityName, id, user }) {
    if (user?.email && record.createdBy !== user.email) {
  throw Object.assign(new Error('Access denied'), { statusCode: 403 });
}

    const record = await EntityRecord.findOne({ _id: id, appId, entityName, deleted: false }).lean();
    if (!record) throw Object.assign(new Error('Record not found'), { statusCode: 404 });

    const schemaDef = await EntitySchema.findOne({ appId, entityName });
    if (!rlsAllows(schemaDef?.rls?.read, user, record)) {
      throw Object.assign(new Error('Access denied'), { statusCode: 403 });
    }

    return entityToBase44(record);
  },

  /**
   * Create a new record.
   */
  async create({ appId, projectId = null, entityName, data, user }) {
    const schemaDef = await EntitySchema.findOne({ appId, entityName });
    if (schemaDef?.rls?.create && !rlsAllows(schemaDef.rls.create, user, null)) {
      throw Object.assign(new Error('Create not permitted'), { statusCode: 403 });
    }

    // Remove any id/created_date/updated_date the client may have sent
    const { id, created_date, updated_date, created_by, ...cleanData } = data || {};

    const record = await EntityRecord.create({
      appId,
      projectId,
      entityName,
      data: cleanData,
      createdBy: user?.email || null,
    });

    const result = entityToBase44(record.toObject());
    rt.emit(appId, entityName, 'create', result);
    return result;
  },

  /**
   * Update a single record by id.
   */
  async update({ appId, entityName, id, data, user }) {
    const record = await EntityRecord.findOne({ _id: id, appId, entityName, deleted: false });
    if (!record) throw Object.assign(new Error('Record not found'), { statusCode: 404 });

    const schemaDef = await EntitySchema.findOne({ appId, entityName });
    if (!rlsAllows(schemaDef?.rls?.update, user, record)) {
      throw Object.assign(new Error('Update not permitted'), { statusCode: 403 });
    }

    const { id: _id, created_date, updated_date, created_by, ...cleanData } = data || {};

    // Merge cleanData into record.data
    record.data = { ...record.data, ...cleanData };
    record.updatedBy = user?.email || null;
    record.markModified('data');
    await record.save();

    const result = entityToBase44(record.toObject());
    rt.emit(appId, entityName, 'update', result);
    return result;
  },

  /**
   * Delete a single record (soft delete).
   */
  async delete({ appId, entityName, id, user }) {
    const record = await EntityRecord.findOne({ _id: id, appId, entityName, deleted: false });
    if (!record) throw Object.assign(new Error('Record not found'), { statusCode: 404 });

    const schemaDef = await EntitySchema.findOne({ appId, entityName });
    if (!rlsAllows(schemaDef?.rls?.delete, user, record)) {
      throw Object.assign(new Error('Delete not permitted'), { statusCode: 403 });
    }

    record.deleted = true;
    record.deletedAt = new Date();
    await record.save();

    const result = { id: id.toString() };
    rt.emit(appId, entityName, 'delete', result);
    return result;
  },

  /**
   * Update all records matching a filter query.
   */
  async updateMany({ appId, projectId = null, entityName, filter = {}, updateData, user }) {
    const dataFilter = buildDataQuery(filter);
    const query = { appId, entityName, deleted: false, ...dataFilter };
    if (projectId !== undefined) query.projectId = projectId;

    // Build a $set that targets data.* fields
    const { $set, $inc, $push, $pull, $unset, ...plainSet } = updateData || {};

    const mongoUpdate = {};
    if ($set || Object.keys(plainSet).length) {
      mongoUpdate.$set = {};
      const toSet = { ...($set || {}), ...plainSet };
      for (const [k, v] of Object.entries(toSet)) {
        mongoUpdate.$set[`data.${k}`] = v;
      }
    }
    if ($inc) {
      mongoUpdate.$inc = {};
      for (const [k, v] of Object.entries($inc)) {
        mongoUpdate.$inc[`data.${k}`] = v;
      }
    }
    if ($unset) {
      mongoUpdate.$unset = {};
      for (const k of Object.keys($unset)) {
        mongoUpdate.$unset[`data.${k}`] = '';
      }
    }

    const result = await EntityRecord.updateMany(query, mongoUpdate);
    return { updated: result.modifiedCount, has_more: false };
  },

  /**
   * Bulk-update: each item in the array must include an `id`.
   */
  async bulkUpdate({ appId, entityName, records, user }) {
    const results = [];
    for (const { id, ...fields } of records) {
      const updated = await entityService.update({ appId, entityName, id, data: fields, user });
      results.push(updated);
    }
    return results;
  },

  /**
   * Import records from a CSV or JSON file.
   */
  async importEntities({ appId, projectId = null, entityName, filePath, fileOriginalName, user }) {
    let rows = [];

    if (fileOriginalName.endsWith('.json')) {
      const raw = fs.readFileSync(filePath, 'utf8');
      rows = JSON.parse(raw);
    } else {
      // CSV / XLSX via the xlsx library
      const wb = XLSX.readFile(filePath);
      const ws = wb.Sheets[wb.SheetNames[0]];
      rows = XLSX.utils.sheet_to_json(ws);
    }

    if (!Array.isArray(rows)) throw new Error('File must contain an array of records');

    const created = [];
    for (const row of rows) {
      const record = await entityService.create({ appId, projectId, entityName, data: row, user });
      created.push(record);
    }

    // Clean up temp file
    try { fs.unlinkSync(filePath); } catch {}

    return { status: 'success', count: created.length, output: created };
  },

};

// ─── Helper ───────────────────────────────────────────────────────────────────

function entityToBase44(record) {
  return {
    id: record._id.toString(),
    ...(record.data || {}),
    created_date: record.createdAt ? new Date(record.createdAt).toISOString() : null,
    updated_date: record.updatedAt ? new Date(record.updatedAt).toISOString() : null,
    created_by: record.createdBy || null,
  };
}

module.exports = entityService;