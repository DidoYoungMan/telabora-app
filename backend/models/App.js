const mongoose = require('mongoose');

/**
 * App  – top-level tenant, equivalent to a base44 appId.
 * Every downloaded base44 project belongs to exactly one App.
 */
const appSchema = new mongoose.Schema(
  {
    appId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    // The app owner (admin user)
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // Registered API keys for this app (used by frontend clients)
    apiKeys: [
      {
        key: { type: String, required: true },
        label: { type: String, default: 'default' },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    settings: {
      allowPublicRead: { type: Boolean, default: false },
      requiresAuth: { type: Boolean, default: false },
    },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('App', appSchema);