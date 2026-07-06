const mongoose = require('mongoose');

/**
 * EntitySchema – stores the JSON schema definition for an entity type.
 * One document per (appId, entityName) pair.
 * This mirrors the `entities/` folder in a base44 download.
 */
const entitySchemaSchema = new mongoose.Schema(
  {
    appId: { type: String, required: true, index: true },
    entityName: { type: String, required: true },
    schema: { type: mongoose.Schema.Types.Mixed, default: {} }, // JSON Schema object
    rls: { type: mongoose.Schema.Types.Mixed, default: {} },    // Row-level security rules
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

entitySchemaSchema.index({ appId: 1, entityName: 1 }, { unique: true });

module.exports = mongoose.model('EntitySchema', entitySchemaSchema);