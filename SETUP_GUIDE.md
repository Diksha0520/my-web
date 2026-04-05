# 🌸 Aarogyashree — Full Stack Setup Guide
## Step-by-Step Instructions for Windows / Mac / Linux

---

## WHAT YOU'LL BUILD
A complete full-stack PCOD/PCOS care platform with:
- ✅ PostgreSQL database (real persistent storage)
- ✅ Node.js + Express REST API backend
- ✅ React + Vite frontend
- ✅ Claude AI (server-side, API key never exposed to browser)
- ✅ Google Places API for doctor verification
- ✅ bcrypt password hashing + JWT authentication
- ✅ Full admin CRUD panel

---

## PREREQUISITES — INSTALL THESE FIRST

### 1. Node.js (v18 or higher)
Download from: https://nodejs.org
Verify: `node --version`  →  should show v18.x.x or higher

### 2. PostgreSQL (v14 or higher)
- **Windows**: Download installer from https://www.postgresql.org/download/windows/
  - During install, set a password for the `postgres` user — REMEMBER IT
  - Default port: 5432
- **Mac**: Run `brew install postgresql@16` then `brew services start postgresql@16`
- **Linux (Ubuntu)**: `sudo apt install postgresql postgresql-contrib`

Verify: `psql --version`

### 3. Git (optional but recommended)
Download from: https://git-scm.com

---

## STEP 1 — CREATE THE DATABASE

Open your terminal / command prompt:

### Windows (using psql):
```
# Open pgAdmin (installed with PostgreSQL) OR open Command Prompt and run:
psql -U postgres

# Inside psql shell, type:
CREATE DATABASE aarogyashree;
\q
```

### Mac / Linux:
```bash
sudo -u postgres psql
CREATE DATABASE aarogyashree;
\q
```

---

## STEP 2 — COPY THE PROJECT FILES

Copy the entire `aarogyashree` folder (from this zip) to wherever you keep your projects.
For example: `C:\Projects\aarogyashree` or `~/projects/aarogyashree`

Your folder structure should look like:
```
aarogyashree/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   └── routes/
│   ├── schema.sql
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api/
    │   ├── components/
    │   ├── context/
    │   ├── pages/
    │   └── styles/
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## STEP 3 — CONFIGURE THE BACKEND

### 3a. Create the .env file
In the `backend/` folder, copy `.env.example` to `.env`:

**Windows**: `copy .env.example .env`
**Mac/Linux**: `cp .env.example .env`

### 3b. Edit the .env file
Open `backend/.env` in any text editor (Notepad, VS Code, etc.) and fill in:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=aarogyashree
DB_USER=postgres
DB_PASSWORD=YOUR_POSTGRES_PASSWORD_HERE   ← change this

JWT_SECRET=any_long_random_string_change_this_abc123xyz   ← change this

ANTHROPIC_API_KEY=sk-ant-your-key-here   ← get from console.anthropic.com

GOOGLE_PLACES_API_KEY=your-google-key-here   ← get from console.cloud.google.com

PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

ADMIN_EMAIL=admin@aarogyashree.in
ADMIN_PASSWORD=Admin@123_ChangeThis!   ← change this
```

### Where to get API keys:

**Anthropic (Claude AI)**:
1. Go to https://console.anthropic.com
2. Sign up / Log in
3. Click "API Keys" → "Create Key"
4. Copy the key (starts with sk-ant-)

**Google Places API**:
1. Go to https://console.cloud.google.com
2. Create a new project (or use existing)
3. Go to "APIs & Services" → "Library"
4. Search "Places API" → Enable it
5. Go to "APIs & Services" → "Credentials" → "Create Credentials" → "API Key"
6. Copy the key
7. (Optional but recommended) Click "Restrict Key" → restrict to "Places API"

---

## STEP 4 — SET UP THE BACKEND

Open a terminal in the `backend/` folder:

```bash
# Navigate to backend folder
cd aarogyashree/backend

# Install all dependencies
npm install

# Create all database tables and seed doctors
node src/config/initDb.js
```

You should see output like:
```
✅ PostgreSQL connected at: 2025-01-01T...
Running 15 SQL statements...
  ✅ CREATE EXTENSION IF NOT EXISTS "uuid-ossp"
  ✅ CREATE TABLE IF NOT EXISTS users (
  ✅ CREATE TABLE IF NOT EXISTS doctors (
  ...
🎉 Database initialised!
```

If you see a connection error, double-check your DB_PASSWORD in .env.

---

## STEP 5 — SET UP THE FRONTEND

Open a NEW terminal in the `frontend/` folder:

```bash
# Navigate to frontend folder
cd aarogyashree/frontend

# Install all dependencies
npm install
```

The frontend .env is already configured:
```
VITE_API_URL=http://localhost:5000/api
```
No changes needed for local development.

---

## STEP 6 — START THE PROJECT

### Start the backend (keep this terminal open):
```bash
# In the backend/ folder:
npm run dev
```

You should see:
```
🚀 Aarogyashree API running at http://localhost:5000
   Environment : development
   Frontend URL: http://localhost:5173
   Admin email : admin@aarogyashree.in
```

### Start the frontend (in a second terminal):
```bash
# In the frontend/ folder:
npm run dev
```

You should see:
```
  VITE v5.x.x  ready in 500 ms
  ➜  Local:   http://localhost:5173/
```

---

## STEP 7 — OPEN THE WEBSITE

Open your browser and go to: **http://localhost:5173**

You should see the Aarogyashree homepage! 🌸

---

## STEP 8 — TEST THE FEATURES

### Test User Registration:
1. Click "Sign Up"
2. Fill in your details with a strong password (uppercase + number + 8+ chars)
3. Click "Create Account"
4. You'll be redirected to your Dashboard

### Test Admin Login:
1. Click "Login"
2. Email: `admin@aarogyashree.in`
3. Password: whatever you set in ADMIN_PASSWORD in .env (default: `Admin@123_ChangeThis!`)
4. You'll see the 🛡️ DB Admin link in the header

### Test AI Chat:
1. Login as any user
2. Click the 💬 chat button (bottom right)
3. Type a question about PCOS
4. The AI responds using Claude via your server (API key stays on server!)

### Test Doctor Verification (Google Places):
1. Login as admin
2. Go to 🛡️ DB Admin → Doctors tab
3. Click "Verify Google" on any doctor
4. Enter a search query like: `Apollo Women's Clinic Delhi`
5. Click "Search Google Places" — it will return real data from Google

### Test Health Logging:
1. Login as any user
2. Go to Dashboard
3. Click "Log Today's Health"
4. Fill in your data and save
5. See it appear in your dashboard table

---

## TROUBLESHOOTING

### "Cannot connect to database"
→ Make sure PostgreSQL is running
→ Check your DB_PASSWORD in .env
→ Windows: Open "Services" and make sure "postgresql-x64-16" is running
→ Mac: `brew services restart postgresql@16`

### "npm install fails"
→ Make sure Node.js v18+ is installed: `node --version`
→ Try deleting `node_modules` folder and running `npm install` again

### "Port 5000 already in use"
→ Change PORT in backend/.env to 5001
→ Update VITE_API_URL in frontend/.env to http://localhost:5001/api

### "AI not working"
→ Check ANTHROPIC_API_KEY in backend/.env starts with sk-ant-
→ Make sure you have credits at console.anthropic.com

### "Google Places returns no results"
→ Check GOOGLE_PLACES_API_KEY in backend/.env
→ Make sure "Places API" is enabled in Google Cloud Console
→ Try a more specific search: "Dr. Priya Sharma Apollo Hospital New Delhi India"

---

## PROJECT API REFERENCE

| Method | URL | Auth | Description |
|--------|-----|------|-------------|
| POST | /api/auth/register | None | Register new user |
| POST | /api/auth/login | None | Login |
| GET | /api/auth/me | JWT | Get current user |
| GET | /api/doctors | None | List doctors |
| POST | /api/doctors/:id/verify-google | Admin | Verify via Google |
| POST | /api/health | JWT | Log health data |
| GET | /api/health/my | JWT | Get my logs |
| POST | /api/consults | JWT | Book consultation |
| GET | /api/consults/my | JWT | My consultations |
| POST | /api/contacts | None | Send contact message |
| POST | /api/ai/chat | JWT | Chat with Claude AI |
| POST | /api/ai/exercise-plan | JWT | Get AI exercise plan |
| POST | /api/ai/diet-plan | JWT | Get AI diet plan |
| GET | /api/admin/stats | Admin | DB stats |
| GET | /api/admin/users | Admin | All users |

---

## SECURITY NOTES

- ✅ All passwords are hashed with bcrypt (12 salt rounds) before storage
- ✅ Anthropic API key lives ONLY on the server — never sent to browser
- ✅ JWT tokens expire in 30 minutes
- ✅ Rate limiting on all sensitive endpoints
- ✅ Input validation with express-validator
- ✅ SQL injection prevention via parameterized queries (pg pool)
- ✅ Emails masked in admin UI
- ✅ CORS restricted to your frontend URL

---

## DEPLOYING TO PRODUCTION (when ready)

### Recommended free/cheap stack:
- **Backend**: Railway (https://railway.app) — free PostgreSQL + Node hosting
- **Frontend**: Vercel (https://vercel.com) — free React hosting

### Railway deployment:
1. Push your backend code to GitHub
2. Go to railway.app → New Project → Deploy from GitHub
3. Add your .env variables in Railway's "Variables" tab
4. Railway auto-detects Node.js and starts with `npm start`

### Vercel deployment:
1. Push your frontend code to GitHub
2. Go to vercel.com → New Project → Import from GitHub
3. Set VITE_API_URL to your Railway backend URL
4. Deploy!

---

## QUICK REFERENCE — ALL COMMANDS

```bash
# Backend setup (once)
cd aarogyashree/backend
npm install
node src/config/initDb.js   # creates tables + seeds data

# Backend start (every time)
npm run dev   # starts on http://localhost:5000

# Frontend setup (once)
cd aarogyashree/frontend
npm install

# Frontend start (every time)
npm run dev   # starts on http://localhost:5173
```

---

Made with 🌸 for Aarogyashree
