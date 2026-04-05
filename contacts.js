// backend/src/routes/contacts.js
const express = require('express');
const { body, validationResult } = require('express-validator');
const { query } = require('../config/db');
const { authMiddleware, adminOnly } = require('../middleware/auth');
const { contactLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// ── SUBMIT CONTACT FORM ───────────────────────────────
router.post('/',
  contactLimiter,
  [
    body('name').trim().isLength({ min: 2, max: 100 }).escape(),
    body('email').isEmail().normalizeEmail(),
    body('phone').optional().matches(/^[+\d\s\-()\/.]{7,20}$/),
    body('topic').optional().isLength({ max: 80 }).escape(),
    body('message').optional().isLength({ max: 2000 }).escape(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });

    // Honeypot check (bots fill 'website' field)
    if (req.body.website) return res.json({ message: 'Message sent!' }); // silent drop

    const { name, email, phone, topic, message } = req.body;
    try {
      await query(
        'INSERT INTO contact_messages (name, email, phone, topic, message) VALUES ($1,$2,$3,$4,$5)',
        [name, email, phone || null, topic || null, message || null]
      );
      res.json({ message: '✓ Message received! We will get back to you within 4 hours.' });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to send message. Please try again.' });
    }
  }
);

// ── ADMIN: ALL MESSAGES ───────────────────────────────
router.get('/admin/all', authMiddleware, adminOnly, async (req, res) => {
  try {
    const result = await query('SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 200');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// ── ADMIN: MARK AS READ ───────────────────────────────
router.patch('/:id/read', authMiddleware, adminOnly, async (req, res) => {
  try {
    await query('UPDATE contact_messages SET is_read = TRUE WHERE id = $1', [req.params.id]);
    res.json({ message: 'Marked as read' });
  } catch (err) {
    res.status(500).json({ error: 'Update failed' });
  }
});

// ── ADMIN: DELETE ─────────────────────────────────────
router.delete('/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    await query('DELETE FROM contact_messages WHERE id = $1', [req.params.id]);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Delete failed' });
  }
});

module.exports = router;
