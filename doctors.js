// backend/src/routes/doctors.js
const express = require('express');
const axios   = require('axios');
const { body, query: qv, validationResult } = require('express-validator');
const { query } = require('../config/db');
const { authMiddleware, adminOnly } = require('../middleware/auth');

const router = express.Router();

// ── GET ALL ACTIVE DOCTORS ─────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { city, online } = req.query;
    let sql = 'SELECT * FROM doctors WHERE is_active = TRUE';
    const params = [];
    if (city && city !== 'all') {
      params.push(city);
      if (city === 'online') {
        sql += ' AND available_online = TRUE';
      } else {
        sql += ` AND city = $${params.length}`;
      }
    }
    sql += ' ORDER BY rating DESC, total_reviews DESC';
    const result = await query(sql, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch doctors' });
  }
});

// ── GET ONE DOCTOR ─────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const result = await query('SELECT * FROM doctors WHERE id = $1', [req.params.id]);
    if (!result.rows[0]) return res.status(404).json({ error: 'Doctor not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch doctor' });
  }
});

// ── VERIFY DOCTOR VIA GOOGLE PLACES ───────────────────
// Admin calls this to verify a doctor's real-world existence
router.post('/:id/verify-google',
  authMiddleware, adminOnly,
  async (req, res) => {
    const { id } = req.params;
    const { search_query } = req.body; // e.g. "Dr. Priya Sharma Apollo Women's Clinic Delhi"

    if (!process.env.GOOGLE_PLACES_API_KEY) {
      return res.status(503).json({ error: 'Google Places API key not configured' });
    }

    try {
      // Step 1: Find Place by text query
      const findRes = await axios.get(
        'https://maps.googleapis.com/maps/api/place/findplacefromtext/json',
        {
          params: {
            input: search_query,
            inputtype: 'textquery',
            fields: 'place_id,name,formatted_address,rating,user_ratings_total,opening_hours,url',
            key: process.env.GOOGLE_PLACES_API_KEY,
          },
          timeout: 8000,
        }
      );

      if (!findRes.data.candidates?.length) {
        return res.status(404).json({
          error: 'No matching place found on Google. Please verify manually.',
          google_status: findRes.data.status,
        });
      }

      const place = findRes.data.candidates[0];

      // Step 2: Get detailed place info
      const detailRes = await axios.get(
        'https://maps.googleapis.com/maps/api/place/details/json',
        {
          params: {
            place_id: place.place_id,
            fields: 'name,formatted_address,rating,user_ratings_total,url,website,formatted_phone_number',
            key: process.env.GOOGLE_PLACES_API_KEY,
          },
          timeout: 8000,
        }
      );

      const detail = detailRes.data.result || {};

      // Step 3: Update doctor record with verified info
      const updated = await query(
        `UPDATE doctors
         SET google_place_id = $1,
             google_verified  = TRUE,
             google_maps_url  = $2,
             rating           = CASE WHEN $3::numeric > 0 THEN $3 ELSE rating END,
             total_reviews    = CASE WHEN $4::int > 0 THEN $4 ELSE total_reviews END
         WHERE id = $5
         RETURNING *`,
        [
          place.place_id,
          detail.url || null,
          detail.rating || 0,
          detail.user_ratings_total || 0,
          id,
        ]
      );

      res.json({
        message: '✅ Doctor verified via Google Places',
        doctor: updated.rows[0],
        google_data: {
          name: detail.name,
          address: detail.formatted_address,
          rating: detail.rating,
          reviews: detail.user_ratings_total,
          maps_url: detail.url,
          phone: detail.formatted_phone_number,
          website: detail.website,
        },
      });
    } catch (err) {
      console.error('Google Places error:', err.message);
      res.status(500).json({ error: 'Google Places verification failed: ' + err.message });
    }
  }
);

// ── ADD DOCTOR (Admin) ────────────────────────────────
router.post('/',
  authMiddleware, adminOnly,
  [
    body('name').trim().isLength({ min: 2, max: 150 }).escape(),
    body('specialization').trim().isLength({ max: 150 }).escape(),
    body('consultation_fee').isFloat({ min: 0, max: 50000 }),
    body('experience_yrs').isInt({ min: 0, max: 60 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });

    const {
      name, specialization, qualification, hospital, city,
      languages, experience_yrs, consultation_fee,
      avatar_emoji, available_online, clinic_days, bio
    } = req.body;

    try {
      const result = await query(
        `INSERT INTO doctors
           (name, specialization, qualification, hospital, city, languages,
            experience_yrs, consultation_fee, avatar_emoji, available_online, clinic_days, bio)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
         RETURNING *`,
        [name, specialization, qualification, hospital, city, languages,
         experience_yrs || 0, consultation_fee || 0,
         avatar_emoji || '👩‍⚕️', available_online !== false, clinic_days, bio]
      );
      res.status(201).json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to add doctor' });
    }
  }
);

// ── UPDATE DOCTOR (Admin) ─────────────────────────────
router.patch('/:id', authMiddleware, adminOnly, async (req, res) => {
  const allowed = ['name','specialization','qualification','hospital','city','languages',
    'experience_yrs','consultation_fee','avatar_emoji','available_online','clinic_days','bio','is_active'];
  const updates = [];
  const vals = [];
  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      vals.push(req.body[key]);
      updates.push(`${key} = $${vals.length}`);
    }
  }
  if (!updates.length) return res.status(400).json({ error: 'No valid fields to update' });
  vals.push(req.params.id);
  try {
    const result = await query(
      `UPDATE doctors SET ${updates.join(', ')} WHERE id = $${vals.length} RETURNING *`,
      vals
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Update failed' });
  }
});

// ── DELETE DOCTOR (Admin) ─────────────────────────────
router.delete('/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    await query('DELETE FROM doctors WHERE id = $1', [req.params.id]);
    res.json({ message: 'Doctor deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Delete failed' });
  }
});

module.exports = router;
