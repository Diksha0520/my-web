// backend/src/routes/admin.js
const express = require('express');
const { query } = require('../config/db');
const { authMiddleware, adminOnly } = require('../middleware/auth');

const router = express.Router();

// All routes require admin
router.use(authMiddleware, adminOnly);

// ── DASHBOARD STATS ───────────────────────────────────
router.get('/stats', async (req, res) => {
  try {
    const [users, doctors, health, consults, contacts] = await Promise.all([
      query('SELECT COUNT(*) FROM users'),
      query('SELECT COUNT(*) FROM doctors'),
      query('SELECT COUNT(*) FROM health_logs'),
      query('SELECT COUNT(*) FROM consultations'),
      query('SELECT COUNT(*) FROM contact_messages'),
    ]);
    res.json({
      users:    parseInt(users.rows[0].count),
      doctors:  parseInt(doctors.rows[0].count),
      health:   parseInt(health.rows[0].count),
      consults: parseInt(consults.rows[0].count),
      contacts: parseInt(contacts.rows[0].count),
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// ── ALL USERS ─────────────────────────────────────────
router.get('/users', async (req, res) => {
  try {
    const result = await query(
      'SELECT id, name, email, phone, age, role, is_active, registered_at, last_login FROM users ORDER BY registered_at DESC'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// ── DELETE USER ───────────────────────────────────────
router.delete('/users/:id', async (req, res) => {
  try {
    await query('DELETE FROM users WHERE id = $1 AND role != $2', [req.params.id, 'admin']);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Delete failed' });
  }
});

// ── TOGGLE USER ACTIVE ────────────────────────────────
router.patch('/users/:id/toggle', async (req, res) => {
  try {
    const result = await query(
      'UPDATE users SET is_active = NOT is_active WHERE id = $1 RETURNING id, name, is_active',
      [req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Update failed' });
  }
});

module.exports = router;
