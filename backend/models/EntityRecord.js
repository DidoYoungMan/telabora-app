const mongoose = require('mongoose');

/**
 * EntityRecord – stores ONE record of ANY entity, for ANY app + project.
 *
 * Isolation strategy (mirrors base44):
 *   appId        → which base44 application
 *   projectId    → which project inside that app  (optional – global entities have no projectId)
 *   entityName   → e.g. 'Projet', 'ElementStructural', 'Formule'
 *   data         → the actual document (free-form JSON, schema validated at app level)
 *   createdBy    → email of the user who created the record (for RLS)
 *
 * Compound indexes guarantee fast, isolated queries and unique IDs per scope.
 */
const entityRecordSchema = new mongoose.Schema(
  {
    // ── Scope ────────────────────────────────────────────────────────────────
    appId: { type: String, required: true, index: true },
    projectId: { type: String, default: null, index: true }, // null = app-global
    entityName: { type: String, required: true, index: true },

    // ── Identity ─────────────────────────────────────────────────────────────
    // We keep Mongo's _id AND expose a stable string `id` so the frontend
    // always gets back the same shape as base44 (plain string id).
    // `id` is set once on creation and never changes.

    // ── Payload ───────────────────────────────────────────────────────────────
    data: { type: mongoose.Schema.Types.Mixed, default: {} },

    // ── Audit ─────────────────────────────────────────────────────────────────
    createdBy: { type: String, default: null }, // user email
    updatedBy: { type: String, default: null },
    deleted: { type: Boolean, default: false }, // soft-delete
    deletedAt: { type: Date, default: null },
  },
  {
    timestamps: true, // adds createdAt, updatedAt
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ── Compound indexes ──────────────────────────────────────────────────────────
entityRecordSchema.index({ appId: 1, entityName: 1 });
entityRecordSchema.index({ appId: 1, projectId: 1, entityName: 1 });
entityRecordSchema.index({ appId: 1, projectId: 1, entityName: 1, createdBy: 1 });

// ── Serializer ───────────────────────────────────────────────────────────────
// Flatten `data` fields into the top-level record so consumers get the same
// shape as base44:  { id, created_date, updated_date, created_by, ...fields }
entityRecordSchema.methods.toBase44 = function () {
  return {
    id: this._id.toString(),
    ...this.data,
    created_date: this.createdAt ? this.createdAt.toISOString() : null,
    updated_date: this.updatedAt ? this.updatedAt.toISOString() : null,
    created_by: this.createdBy,
  };
};

module.exports = mongoose.model('EntityRecord', entityRecordSchema);