-- ═══════════════════════════════════════════════════════
--  Aarogyashree - PostgreSQL Schema
--  Run: psql -U postgres -d aarogyashree -f schema.sql
-- ═══════════════════════════════════════════════════════

-- Create database (run this separately as superuser first)
-- CREATE DATABASE aarogyashree;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── USERS ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name         VARCHAR(100) NOT NULL,
  email        VARCHAR(150) UNIQUE NOT NULL,
  phone        VARCHAR(20),
  age          SMALLINT CHECK (age >= 13 AND age <= 120),
  password_hash VARCHAR(255) NOT NULL,
  role         VARCHAR(20) NOT NULL DEFAULT 'patient' CHECK (role IN ('patient','admin')),
  is_active    BOOLEAN DEFAULT TRUE,
  last_login   TIMESTAMPTZ,
  registered_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- ── DOCTORS ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS doctors (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name              VARCHAR(150) NOT NULL,
  specialization    VARCHAR(150),
  qualification     VARCHAR(200),
  hospital          VARCHAR(200),
  city              VARCHAR(80),
  languages         VARCHAR(150),
  experience_yrs    SMALLINT DEFAULT 0,
  consultation_fee  NUMERIC(10,2) DEFAULT 0,
  rating            NUMERIC(3,1) DEFAULT 5.0 CHECK (rating >= 0 AND rating <= 5),
  total_reviews     INT DEFAULT 0,
  avatar_emoji      VARCHAR(10) DEFAULT '👩‍⚕️',
  available_online  BOOLEAN DEFAULT TRUE,
  clinic_days       VARCHAR(60),
  bio               TEXT,
  google_place_id   VARCHAR(255),   -- from Google Places verification
  google_verified   BOOLEAN DEFAULT FALSE,
  google_maps_url   VARCHAR(500),
  is_active         BOOLEAN DEFAULT TRUE,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_doctors_city ON doctors(city);
CREATE INDEX IF NOT EXISTS idx_doctors_active ON doctors(is_active);

-- ── HEALTH LOGS ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS health_logs (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  log_date     DATE NOT NULL DEFAULT CURRENT_DATE,
  weight_kg    NUMERIC(5,1),
  water_glasses SMALLINT,
  sleep_hours  NUMERIC(4,1),
  energy_level SMALLINT CHECK (energy_level >= 0 AND energy_level <= 10),
  cycle_day    SMALLINT,
  mood         VARCHAR(50),
  notes        TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_health_user ON health_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_health_date ON health_logs(log_date);

-- ── CONSULTATIONS ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS consultations (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  doctor_id     UUID REFERENCES doctors(id) ON DELETE SET NULL,
  doctor_name   VARCHAR(150),   -- denormalized snapshot
  consult_type  VARCHAR(30) DEFAULT 'Video Call' CHECK (consult_type IN ('Video Call','Phone Call','In-Clinic')),
  consult_date  DATE NOT NULL,
  consult_time  VARCHAR(20),
  complaint     TEXT,
  status        VARCHAR(20) DEFAULT 'Pending' CHECK (status IN ('Pending','Confirmed','Completed','Cancelled')),
  booked_at     TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_consult_user ON consultations(user_id);
CREATE INDEX IF NOT EXISTS idx_consult_date ON consultations(consult_date);
CREATE INDEX IF NOT EXISTS idx_consult_status ON consultations(status);

-- ── CONTACT MESSAGES ──────────────────────────────────
CREATE TABLE IF NOT EXISTS contact_messages (
  id        UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name      VARCHAR(100) NOT NULL,
  email     VARCHAR(150) NOT NULL,
  phone     VARCHAR(20),
  topic     VARCHAR(80),
  message   TEXT,
  is_read   BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── SEED DOCTORS ──────────────────────────────────────
INSERT INTO doctors (name, specialization, qualification, hospital, city, languages, experience_yrs, consultation_fee, rating, total_reviews, avatar_emoji, available_online, clinic_days, bio, google_verified)
VALUES
('Dr. Priya Sharma', 'Gynecologist & PCOS Specialist', 'MBBS, MD (AIIMS Delhi)', 'Apollo Women''s Clinic', 'Delhi', 'Hindi, English', 12, 800, 4.9, 342, '👩‍⚕️', TRUE, 'Mon–Fri', 'Specialist in hormonal health with over a decade of PCOS management.', FALSE),
('Dr. Meena Krishnan', 'Endocrinologist & Dietitian', 'MD, DM Endocrinology', 'Fortis Hormonal Health', 'Mumbai', 'Tamil, Hindi, English', 15, 1000, 4.8, 289, '👩‍⚕️', TRUE, 'Tue–Sat', 'Expert in insulin resistance, thyroid, and PCOS metabolic management.', FALSE),
('Dr. Arjun Verma', 'Reproductive Medicine Specialist', 'MBBS, MS, DNB', 'Bloom Fertility Centre', 'Bengaluru', 'Kannada, Hindi, English', 10, 1200, 4.7, 198, '🧑‍⚕️', FALSE, 'Thu–Sat', 'Focused on fertility preservation and reproductive outcomes in PCOS.', FALSE),
('Dr. Sunita Patel', 'Ayurvedic PCOS Specialist', 'BAMS, MD Ayurveda', 'Ayurveda Wellness Hub', 'Pune', 'Marathi, Hindi, English', 18, 600, 4.9, 512, '👩‍⚕️', TRUE, 'Mon–Sat', 'Integrative Ayurvedic approach combining herbs, yoga, and diet for PCOS.', FALSE)
ON CONFLICT DO NOTHING;
