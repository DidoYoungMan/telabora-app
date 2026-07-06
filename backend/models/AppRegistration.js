const mongoose = require('mongoose');

/**
 * AppRegistration
 * Extends the existing App model with SSO-specific configuration.
 * One document per App that participates in SSO.
 *
 * Why separate from App?  So the SSO layer is a clean add-on and
 * apps that don't need SSO are unaffected.
 */
const appRegistrationSchema = new mongoose.Schema(
  {
    // Links to App.appId
    appId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    // Display info shown on the app launcher portal
    displayName: { type: String, required: true },
    description: { type: String, default: '' },
    iconUrl: { type: String, default: '' },
    category: { type: String, default: 'general' }, // e.g. "engineering", "finance"
    tags: [{ type: String }],

    // Where to send the user after SSO login
    // Supports multiple origins (subdomains, paths, different domains)
    allowedRedirectUris: [{ type: String, required: true }],

    // Where to send the user when they logout from this app
    postLogoutRedirectUris: [{ type: String }],

    // The app's origin(s) – used for CORS on the token endpoint
    allowedOrigins: [{ type: String }],

    // Whether this app is shown in the launcher portal
    showInLauncher: { type: Boolean, default: true },
    launcherUrl: { type: String, default: '' },  // deep link to open the app

    // Access control: which users/roles can see this app in the launcher
    accessPolicy: {
      // 'public'  → all logged-in users
      // 'roles'   → only users with listed roles
      // 'users'   → only specific user ids
      type: {
        type: String,
        enum: ['public', 'roles', 'users'],
        default: 'public',
      },
      roles: [{ type: String }],
      userIds: [{ type: mongoose.Schema.Types.ObjectId }],
    },

    // Token lifetime for JWTs issued to this app (seconds)
    accessTokenTtl: { type: Number, default: 3600 },       // 1 hour
    refreshTokenTtl: { type: Number, default: 604800 },    // 7 days

    // Client secret (only needed for confidential clients / server-side apps)
    clientSecret: { type: String, select: false },

    active: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AppRegistration', appRegistrationSchema);