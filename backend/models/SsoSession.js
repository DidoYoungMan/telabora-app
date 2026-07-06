const mongoose = require('mongoose');

/**
 * SsoSession
 * One document = one user's active platform-wide login.
 *
 * Flow:
 *   1. User logs in on the SSO portal → we create a SsoSession.
 *   2. We issue a short-lived `authCode` (one-time token).
 *   3. Each app exchanges the authCode for a per-app JWT on the backend.
 *   4. The JWT carries { userId, appId, sessionId } so we can revoke it centrally.
 *
 * The refreshToken is stored here for silent session renewal.
 */
const ssoSessionSchema = new mongoose.Schema(
  {
    // The authenticated user
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    // Opaque session id – stored in the SSO portal cookie
    sessionToken: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    // One-time authorization codes (PKCE-style)
    // Multiple codes can be pending (user opens several apps quickly)
    authCodes: [
      {
        code: { type: String, required: true },
        appId: { type: String, required: true },
        redirectUri: { type: String, required: true },
        expiresAt: { type: Date, required: true },
        used: { type: Boolean, default: false },
        codeChallenge: { type: String },          // PKCE SHA-256 of verifier
        codeChallengeMethod: { type: String, default: 'S256' },
      },
    ],

    // Track which apps this session has already accessed
    grantedApps: [
      {
        appId: { type: String, required: true },
        grantedAt: { type: Date, default: Date.now },
        lastUsedAt: { type: Date, default: Date.now },
      },
    ],

    // Session lifetime
    expiresAt: {
      type: Date,
      required: true,
      index: { expireAfterSeconds: 0 }, // MongoDB TTL – auto-deletes expired sessions
    },

    // Security metadata
    ipAddress: { type: String },
    userAgent: { type: String },
    active: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

ssoSessionSchema.index({ userId: 1, active: 1 });

module.exports = mongoose.model('SsoSession', ssoSessionSchema);