// backend/src/routes/auth.js
const express = require('express');
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { query } = require('../config/db');
const { authLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// ── REGISTER ──────────────────────────────────────────
router.post('/register',
  authLimiter,
  [
    body('name').trim().isLength({ min: 2, max: 100 }).escape(),
    body('email').isEmail().normalizeEmail(),
    body('phone').optional().matches(/^[+\d\s\-()\/.]{7,20}$/),
    body('age').optional().isInt({ min: 13, max: 120 }),
    body('password')
      .isLength({ min: 8, max: 128 })
      .matches(/[A-Z]/).withMessage('Must contain uppercase')
      .matches(/[0-9]/).withMessage('Must contain a number'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const { name, email, phone, age, password } = req.body;

    try {
      // Check duplicate email
      const exists = await query('SELECT id FROM users WHERE email = $1', [email]);
      if (exists.rows.length > 0) {
        return res.status(409).json({ error: 'An account with this email already exists.' });
      }

      // Hash password (salt rounds: 12)
      const password_hash = await bcrypt.hash(password, 12);

      const result = await query(
        `INSERT INTO users (name, email, phone, age, password_hash, role)
         VALUES ($1, $2, $3, $4, $5, 'patient')
         RETURNING id, name, email, phone, age, role, registered_at`,
        [name, email, phone || null, age || null, password_hash]
      );

      const user = result.rows[0];
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role, name: user.name },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '30m' }
      );

      res.status(201).json({ token, user });
    } catch (err) {
      console.error('Register error:', err);
      res.status(500).json({ error: 'Registration failed. Please try again.' });
    }
  }
);

// ── LOGIN ─────────────────────────────────────────────
router.post('/login',
  authLimiter,
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Invalid credentials.' });
    }

    const { email, password } = req.body;

    try {
      // Admin login
      if (email === process.env.ADMIN_EMAIL) {
        const match = await bcrypt.compare(password, await getAdminHash());
        if (!match) {
          return res.status(401).json({ error: 'Invalid credentials.' });
        }
        const token = jwt.sign(
          { id: 'admin-001', email, role: 'admin', name: 'Admin' },
          process.env.JWT_SECRET,
          { expiresIn: '8h' }
        );
        return res.json({ token, user: { id: 'admin-001', name: 'Admin', email, role: 'admin' } });
      }

      const result = await query('SELECT * FROM users WHERE email = $1 AND is_active = TRUE', [email]);
      if (result.rows.length === 0) {
        // Generic message prevents user enumeration
        return res.status(401).json({ error: 'Invalid credentials.' });
      }

      const user = result.rows[0];
      const match = await bcrypt.compare(password, user.password_hash);
      if (!match) {
        return res.status(401).json({ error: 'Invalid credentials.' });
      }

      // Update last_login
      await query('UPDATE users SET last_login = NOW() WHERE id = $1', [user.id]);

      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role, name: user.name },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '30m' }
      );

      const { password_hash, ...safeUser } = user;
      res.json({ token, user: safeUser });
    } catch (err) {
      console.error('Login error:', err);
      res.status(500).json({ error: 'Login failed. Please try again.' });
    }
  }
);

// ── GET CURRENT USER ──────────────────────────────────
const { authMiddleware } = require('../middleware/auth');

router.get('/me', authMiddleware, async (req, res) => {
  try {
    if (req.user.id === 'admin-001') {
      return res.json({ id: 'admin-001', name: 'Admin', email: process.env.ADMIN_EMAIL, role: 'admin' });
    }
    const result = await query(
      'SELECT id, name, email, phone, age, role, registered_at, last_login FROM users WHERE id = $1',
      [req.user.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'User not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Helper — create admin hash on first run if not set
let _adminHash = null;
async function getAdminHash() {
  if (_adminHash) return _adminHash;
  _adminHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123', 12);
  return _adminHash;
}

module.exports = router;
