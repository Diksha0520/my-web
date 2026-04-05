// backend/src/routes/consults.js
const express = require('express');
const { body, validationResult } = require('express-validator');
const { query } = require('../config/db');
const { authMiddleware, adminOnly } = require('../middleware/auth');
const { apiLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// ── BOOK CONSULTATION ─────────────────────────────────
router.post('/',
  authMiddleware,
  apiLimiter,
  [
    body('doctor_id').isUUID(),
    body('consult_type').isIn(['Video Call', 'Phone Call', 'In-Clinic']),
    body('consult_date').isDate(),
    body('consult_time').notEmpty(),
    body('complaint').optional().isLength({ max: 500 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });

    const { doctor_id, consult_type, consult_date, consult_time, complaint } = req.body;

    // Validate date is in the future
    const today = new Date(); today.setHours(0,0,0,0);
    const chosen = new Date(consult_date);
    if (chosen < today) return res.status(400).json({ error: 'Please select a future date.' });

    // Max 90 days ahead
    const maxDate = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
    if (chosen > maxDate) return res.status(400).json({ error: 'Cannot book more than 3 months ahead.' });

    try {
      // Fetch doctor name for denormalized snapshot
      const docRes = await query('SELECT name FROM doctors WHERE id = $1 AND is_active = TRUE', [doctor_id]);
      if (!docRes.rows[0]) return res.status(404).json({ error: 'Doctor not found or inactive.' });

      const result = await query(
        `INSERT INTO consultations
           (user_id, doctor_id, doctor_name, consult_type, consult_date, consult_time, complaint)
         VALUES ($1,$2,$3,$4,$5,$6,$7)
         RETURNING *`,
        [req.user.id, doctor_id, docRes.rows[0].name, consult_type, consult_date, consult_time, complaint || null]
      );
      res.status(201).json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Booking failed. Please try again.' });
    }
  }
);

// ── MY CONSULTATIONS ──────────────────────────────────
router.get('/my', authMiddleware, async (req, res) => {
  try {
    const result = await query(
      `SELECT c.*, d.avatar_emoji, d.hospital
       FROM consultations c
       LEFT JOIN doctors d ON d.id = c.doctor_id
       WHERE c.user_id = $1
       ORDER BY c.booked_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch consultations' });
  }
});

// ── ADMIN: ALL CONSULTATIONS ──────────────────────────
router.get('/admin/all', authMiddleware, adminOnly, async (req, res) => {
  try {
    const result = await query(
      `SELECT c.*, u.name as patient_name, u.phone as patient_phone
       FROM consultations c
       JOIN users u ON u.id = c.user_id
       ORDER BY c.booked_at DESC LIMIT 200`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch all consultations' });
  }
});

// ── ADMIN: UPDATE STATUS ──────────────────────────────
router.patch('/:id/status', authMiddleware, adminOnly, async (req, res) => {
  const { status } = req.body;
  const allowed = ['Pending','Confirmed','Completed','Cancelled'];
  if (!allowed.includes(status)) return res.status(400).json({ error: 'Invalid status' });
  try {
    const result = await query(
      'UPDATE consultations SET status = $1 WHERE id = $2 RETURNING *',
      [status, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Update failed' });
  }
});

// ── DELETE ─────────────────────────────────────────────
router.delete('/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    await query('DELETE FROM consultations WHERE id = $1', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Delete failed' });
  }
});

module.exports = router;
