// backend/src/index.js
require('dotenv').config();

const express    = require('express');
const cors       = require('cors');
const helmet     = require('helmet');
const compression = require('compression');
const morgan     = require('morgan');
const { testConnection } = require('./config/db');
const { apiLimiter }     = require('./middleware/rateLimiter');

// Route imports
const authRoutes    = require('./routes/auth');
const doctorRoutes  = require('./routes/doctors');
const healthRoutes  = require('./routes/health');
const consultRoutes = require('./routes/consults');
const contactRoutes = require('./routes/contacts');
const aiRoutes      = require('./routes/ai');
const adminRoutes   = require('./routes/admin');

const app  = express();
const PORT = process.env.PORT || 5000;

// ── SECURITY HEADERS ──────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      connectSrc: ["'self'", 'https://api.anthropic.com', 'https://maps.googleapis.com'],
    },
  },
}));

// ── CORS ──────────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization'],
}));

// ── MIDDLEWARE ────────────────────────────────────────
app.use(compression());
app.use(express.json({ limit: '16kb' })); // prevent large payload attacks
app.use(express.urlencoded({ extended: true, limit: '16kb' }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// ── RATE LIMIT ALL API ROUTES ─────────────────────────
app.use('/api/', apiLimiter);

// ── ROUTES ────────────────────────────────────────────
app.use('/api/auth',     authRoutes);
app.use('/api/doctors',  doctorRoutes);
app.use('/api/health',   healthRoutes);
app.use('/api/consults', consultRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/ai',       aiRoutes);
app.use('/api/admin',    adminRoutes);

// ── HEALTH CHECK ──────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString(), env: process.env.NODE_ENV });
});

// ── 404 ───────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// ── GLOBAL ERROR HANDLER ──────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error',
  });
});

// ── START ─────────────────────────────────────────────
async function start() {
  await testConnection();
  app.listen(PORT, () => {
    console.log(`\n🚀 Aarogyashree API running at http://localhost:${PORT}`);
    console.log(`   Environment : ${process.env.NODE_ENV}`);
    console.log(`   Frontend URL: ${process.env.FRONTEND_URL}`);
    console.log(`   Admin email : ${process.env.ADMIN_EMAIL}\n`);
  });
}

start().catch(console.error);
