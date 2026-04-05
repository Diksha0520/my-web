// backend/src/routes/ai.js
// Server-side Claude proxy — API key stays on server, never exposed to browser
const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');
const { body, validationResult } = require('express-validator');
const { authMiddleware } = require('../middleware/auth');
const { aiLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// Lazy-init Anthropic client so missing key at startup doesn't crash
function getClient() {
  if (!process.env.ANTHROPIC_API_KEY) throw new Error('Anthropic API key not configured on server.');
  return new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
}

// ── GENERAL PCOS CHAT ─────────────────────────────────
router.post('/chat',
  authMiddleware,
  aiLimiter,
  [
    body('message').trim().isLength({ min: 1, max: 1000 }),
    body('history').optional().isArray({ max: 20 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });

    const { message, history = [] } = req.body;

    // Sanitize history — only allow role/content
    const safeHistory = history
      .filter(m => ['user','assistant'].includes(m.role) && typeof m.content === 'string')
      .map(m => ({ role: m.role, content: m.content.substring(0, 2000) }))
      .slice(-10); // keep last 10 turns

    try {
      const client = getClient();
      const response = await client.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1024,
        system: `You are Aarogy AI, a warm, knowledgeable PCOS/PCOD health assistant for Aarogyashree, an Indian women's health platform.
Keep responses concise (3–6 sentences), empathetic, and practical.
Respond in the same language the user writes in (Hindi or English).
Focus on: PCOD/PCOS symptoms, hormonal health, diet, exercise, Ayurveda, fertility, mental health.
ALWAYS remind users to consult a qualified doctor for medical decisions.
Never diagnose. Use relevant emojis to keep the tone warm.
Today's date: ${new Date().toLocaleDateString('en-IN')}`,
        messages: [
          ...safeHistory,
          { role: 'user', content: message }
        ],
      });

      const reply = response.content
        .filter(b => b.type === 'text')
        .map(b => b.text)
        .join('\n');

      res.json({ reply, inputTokens: response.usage?.input_tokens, outputTokens: response.usage?.output_tokens });
    } catch (err) {
      console.error('Claude chat error:', err.message);
      res.status(500).json({ error: 'AI service temporarily unavailable. Please try again.' });
    }
  }
);

// ── PERSONALISED EXERCISE PLAN ────────────────────────
router.post('/exercise-plan',
  authMiddleware,
  aiLimiter,
  [body('context').optional().isLength({ max: 500 })],
  async (req, res) => {
    const { context = 'PCOS patient looking for exercise guidance' } = req.body;
    try {
      const client = getClient();
      const response = await client.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1500,
        system: 'You are a certified PCOS exercise and wellness specialist. Create personalised, evidence-based weekly exercise plans for Indian women with PCOD/PCOS. Use warm, encouraging language with emojis. Format with clear sections.',
        messages: [{
          role: 'user',
          content: `Create a detailed 7-day exercise plan for PCOS management.
Patient context: ${context}
Include:
1. Daily schedule (specific exercises, sets/reps or duration)
2. Why each exercise helps PCOS specifically
3. Precautions and modifications for beginners
4. 3 motivational tips
5. Foods to eat before/after workout
Keep it practical for Indian women with a busy lifestyle.`
        }],
      });

      const plan = response.content.filter(b => b.type === 'text').map(b => b.text).join('\n');
      res.json({ plan });
    } catch (err) {
      console.error('Exercise plan error:', err.message);
      res.status(500).json({ error: 'AI service temporarily unavailable.' });
    }
  }
);

// ── DIET PLAN ─────────────────────────────────────────
router.post('/diet-plan',
  authMiddleware,
  aiLimiter,
  [body('context').optional().isLength({ max: 500 })],
  async (req, res) => {
    const { context = '' } = req.body;
    try {
      const client = getClient();
      const response = await client.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1500,
        system: 'You are a certified dietitian specialising in PCOS and Indian cuisine. Create practical, culturally-appropriate meal plans.',
        messages: [{
          role: 'user',
          content: `Create a 7-day PCOS-friendly Indian meal plan.
Context: ${context || 'Indian woman with PCOS, regular lifestyle'}
Include:
- Breakfast, lunch, dinner, 2 snacks each day
- Focus on low-GI, anti-inflammatory foods available in India
- Foods to avoid for PCOS
- Hydration tips
Use common Indian ingredients and cooking methods.`
        }],
      });
      const plan = response.content.filter(b => b.type === 'text').map(b => b.text).join('\n');
      res.json({ plan });
    } catch (err) {
      res.status(500).json({ error: 'AI service temporarily unavailable.' });
    }
  }
);

module.exports = router;
