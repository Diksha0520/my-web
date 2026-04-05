# Aarogyashree - Full Stack Project

## Tech Stack
- Frontend: React (Vite)
- Backend: Node.js + Express
- Database: PostgreSQL
- AI: Anthropic Claude API
- Doctor Verification: Google Places API
- Auth: JWT + bcrypt
- File hosting: Local / Cloud

## Folder Structure
aarogyashree/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   └── rateLimiter.js
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── doctors.js
│   │   │   ├── health.js
│   │   │   ├── consults.js
│   │   │   ├── contacts.js
│   │   │   └── ai.js
│   │   └── index.js
│   ├── .env
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── client.js
    │   ├── pages/
    │   └── App.jsx
    ├── .env
    └── package.json
