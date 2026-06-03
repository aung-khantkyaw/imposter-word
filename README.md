# Imposter Word

Real-time multiplayer social deduction party game with online and face-to-face modes.

## Stack

- Frontend: React, Vite, Tailwind CSS, Framer Motion, Lucide Icons, Socket.IO client
- Backend: Node.js, Express, Socket.IO
- Database: Neon serverless PostgreSQL via `pg` pool

## Setup

1. Create a Neon database.
2. Run [`backend/db/schema.sql`](backend/db/schema.sql) in the Neon SQL editor.
3. Copy env files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

4. Set `DATABASE_URL` in `backend/.env`.
5. Install and run:

```bash
cd backend
npm install
npm run dev
```

```bash
cd frontend
npm install
npm run dev
```

Frontend defaults to `http://localhost:5173`; backend defaults to `http://localhost:4000`.

## Game Modes

- Online mode: typed clues plus room chat.
- Offline mode: no typed clues or chat; the app shows the current speaker and host voting controls for in-person play.
