// backend/src/config/initDb.js
// Run once: node src/config/initDb.js
const { pool } = require('./db');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

async function init() {
  const schemaPath = path.join(__dirname, '../../schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');
  // Split on semicolons but skip extension/comment lines
  const statements = sql
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0 && !s.startsWith('--') && !s.startsWith('CREATE DATABASE'));

  console.log(`Running ${statements.length} SQL statements...`);
  for (const stmt of statements) {
    try {
      await pool.query(stmt);
      console.log('  ✅', stmt.substring(0, 60).replace(/\n/g,' '));
    } catch (err) {
      console.error('  ❌', err.message, '\n    for:', stmt.substring(0,60));
    }
  }
  console.log('\n🎉 Database initialised!');
  await pool.end();
}

init().catch(console.error);
