require('dotenv').config();

const express = require('express');
const http = require('http');
const { Server: SocketIO } = require('socket.io');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
const path = require('path');
const fs = require('fs-extra');

const multer = require('multer');
// const path = require('path');
// const fs = require('fs');

const UPLOADS_DIR = process.env.UPLOADS_DIR || path.join(__dirname, 'uploads');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`);
  },
});

const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } }); // 10MB

const { connect: connectDB } = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const realtimeEmitter = require('./utils/realtimeEmitter');

// ─── App setup ────────────────────────────────────────────────────────────────

const app = express();
const server = http.createServer(app);

// ─── Socket.IO ────────────────────────────────────────────────────────────────

// const corsOrigins = (process.env.CORS_ORIGINS || 'http://localhost:8080')
//   .split(',')
//   .map(s => s.trim());
const corsOrigins = (process.env.CORS_ORIGINS || 'http://localhost:8080')
  .split(',')
  .map(s => s.trim());

const io = new SocketIO(server, {
  cors: {
    origin: corsOrigins,
    methods: ['GET', 'POST'],
  },
});

realtimeEmitter.init(io);
app.set('io', io);

// Clients join rooms like `appId:entityName` to receive entity change events
io.on('connection', (socket) => {
  socket.on('subscribe', ({ appId, entityName }) => {
    if (appId && entityName) {
      socket.join(`${appId}:${entityName}`);
    }
  });
  socket.on('unsubscribe', ({ appId, entityName }) => {
    if (appId && entityName) {
      socket.leave(`${appId}:${entityName}`);
    }
  });
});

// ─── Global middleware ────────────────────────────────────────────────────────

app.use(helmet());
app.use(cors({ origin: corsOrigins, credentials: true }));
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Dynamic CORS for SSO (must be before routes)
const { ssocors } = require('./middleware/ssoMiddleware');
app.use(ssocors);

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// Rate limiting
app.use(
  rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'),
    max: parseInt(process.env.RATE_LIMIT_MAX || '500'),
    standardHeaders: true,
    legacyHeaders: false,
  })
);

// Ensure uploads dir exists
fs.ensureDirSync(process.env.UPLOAD_DIR || './uploads');

// Static uploads (optional – serve uploaded files)
app.use('/uploads', express.static(path.resolve(process.env.UPLOAD_DIR || './uploads')));

// ─── Routes ───────────────────────────────────────────────────────────────────

app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const fileUrl = `${process.env.BASE_URL || 'http://localhost:4000'}/uploads/${req.file.filename}`;
  res.json({ file_url: fileUrl });
});


// SSO portal (serves portal.html + API)
app.use('/sso/portal', express.static(path.join(__dirname, 'sso/public')));
app.use('/sso', require('./routes/sso'));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/apps', require('./routes/apps'));

// Entity CRUD routes – nested under /api/apps/:appId
app.use('/api/apps/:appId', require('./routes/entities'));

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// 404
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
});

// Error handler (must be last)
app.use(errorHandler);

// ─── Start ────────────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 5100;

(async () => {
  try {
    await connectDB();
    server.listen(PORT, () => {
      console.log(`🚀  Server running on http://localhost:${PORT}`);
      console.log(`🌍  Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
})();

module.exports = { app, server };