// backend/src/routes/health.js
const express = require('express');
const { body, validationResult } = require('express-validator');
const { query } = require('../config/db');
const { authMiddleware, adminOnly } = require('../middleware/auth');

const router = express.Router();

// ── GET MY HEALTH LOGS ─────────────────────────────────
router.get('/my', authMiddleware, async (req, res) => {
  try {
    const result = await query(
      'SELECT * FROM health_logs WHERE user_id = $1 ORDER BY log_date DESC, created_at DESC LIMIT 90',
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch health logs' });
  }
});

// ── LOG TODAY'S HEALTH ────────────────────────────────
router.post('/',
  authMiddleware,
  [
    body('weight_kg').optional().isFloat({ min: 20, max: 500 }),
    body('water_glasses').optional().isInt({ min: 0, max: 30 }),
    body('sleep_hours').optional().isFloat({ min: 0, max: 24 }),
    body('energy_level').optional().isInt({ min: 0, max: 10 }),
    body('cycle_day').optional().isInt({ min: 1, max: 40 }),
    body('mood').optional().isLength({ max: 50 }),
    body('notes').optional().isLength({ max: 500 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });

    const { weight_kg, water_glasses, sleep_hours, energy_level, cycle_day, mood, notes } = req.body;
    try {
      const result = await query(
        `INSERT INTO health_logs
           (user_id, log_date, weight_kg, water_glasses, sleep_hours, energy_level, cycle_day, mood, notes)
         VALUES ($1, CURRENT_DATE, $2, $3, $4, $5, $6, $7, $8)
         RETURNING *`,
        [req.user.id, weight_kg || null, water_glasses || null, sleep_hours || null,
         energy_level || null, cycle_day || null, mood || null, notes || null]
      );
      res.status(201).json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to save health log' });
    }
  }
);

// ── DELETE A LOG ──────────────────────────────────────
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    // Users can only delete their own logs; admins can delete any
    const where = req.user.role === 'admin'
      ? 'id = $1'
      : 'id = $1 AND user_id = $2';
    const params = req.user.role === 'admin'
      ? [req.params.id]
      : [req.params.id, req.user.id];
    await query(`DELETE FROM health_logs WHERE ${where}`, params);
    res.json({ message: 'Log deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Delete failed' });
  }
});

// ── ADMIN: GET ALL LOGS ───────────────────────────────
router.get('/admin/all', authMiddleware, adminOnly, async (req, res) => {
  try {
    const result = await query(
      `SELECT h.*, u.name as user_name
       FROM health_logs h
       JOIN users u ON u.id = h.user_id
       ORDER BY h.created_at DESC LIMIT 100`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch all logs' });
  }
});

module.exports = router;
