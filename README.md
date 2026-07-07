# Verve

A project management app with real-time collaboration: boards, tasks, chat, Pomodoro-style timers, and statistics.

**Live demo:** https://verve-iie4.onrender.com

## Features

- **Boards** — create boards, invite members by join code, organize work into categories (lists) with drag-and-drop reordering of both tasks and categories
- **Tasks** — descriptions, due dates, labels, checklists, and per-task activity
- **Filtering** — filter the board by labels, members, and due dates
- **Real-time collaboration** — board changes, chat messages, and timers sync live across all connected members via Socket.IO
- **Board chat** — built-in chat room per board
- **Pomodoro-style timers** — shared timers synced across the board's members
- **Activity feed** — a running log of what happened on the board
- **Statistics** — charts of task and session activity (Chart.js)
- **Auth** — JWT access + refresh tokens, password reset via email
- **Profiles** — avatars with image cropping, uploaded to Cloudinary
- **Themes** — light/dark mode (Tailwind + tw-colors)

## Screenshots

<!-- TODO: add screenshots -->
<!-- ![Board view](docs/screenshots/board.png) -->
<!-- ![Statistics](docs/screenshots/statistics.png) -->

## Tech stack

| Layer     | Technologies |
|-----------|--------------|
| Frontend  | Angular 17 (NgModules), Tailwind CSS, PrimeNG, Angular CDK drag-drop, Chart.js, Socket.IO client |
| Backend   | Node.js, Express, TypeScript, Mongoose (MongoDB Atlas), Socket.IO, JWT, Cloudinary, Nodemailer |
| Deploy    | Render (single web service — the backend serves the built frontend statically) |

## Repository layout

```
verve/
├── frontend/   # Angular app (independent npm project)
├── backend/    # Express API + Socket.IO server (independent npm project)
└── render.yaml # Render deploy config
```

## Local setup

Prerequisites: Node.js 18+, a MongoDB database (Atlas or local), and optionally Cloudinary + SMTP credentials for uploads and password-reset emails.

Both projects need `--legacy-peer-deps` (peer-dependency conflicts otherwise).

### 1. Backend

```bash
cd backend
npm install --legacy-peer-deps
```

Create `backend/.env` (see `.env.example` if present):

```ini
NODE_ENV=development
PORT=8000

# MongoDB Atlas connection pieces (assembled in src/databases/index.ts)
DB_USERNAME=...
DB_PASS=...
DB_HOST=cluster0.xxxxx.mongodb.net
DB_NAME=verve

# JWT
SECRET_KEY=...
REFRESH_SECRET_KEY=...

# CORS / cookies
ORIGIN=http://localhost:4200
COOKIE_DOMAIN=localhost

# Logging
LOG_FORMAT=dev
LOG_DIR=../logs

# Password-reset emails (optional for basic development)
EMAIL_HOST=...
EMAIL_PORT=587
EMAIL_USER=...
EMAIL_PASSWORD=...
EMAIL_FROM=...
```

Start the dev server (http://localhost:8000):

```bash
npm run dev
```

### 2. Frontend

```bash
cd frontend
npm install --legacy-peer-deps
npm start   # http://localhost:4200
```

The dev frontend expects the backend on `http://localhost:8000` (`src/environments/environment.ts`).

### API docs

Swagger UI is served at `http://localhost:8000/api-docs` (non-production only).

## Scripts

### Backend (`cd backend`)

| Command | Description |
|---------|-------------|
| `npm run dev` | Dev server with reload (nodemon + ts-node) |
| `npm run build` | Compile to `dist/` (tsc + tsc-alias) |
| `npm test` | Jest |

### Frontend (`cd frontend`)

| Command | Description |
|---------|-------------|
| `npm start` | Dev server on http://localhost:4200 |
| `npm run build:prod` | Production build → `dist/frontend` |
| `npm test` | Karma + Jasmine |

## Deployment

Deployed to Render as a single web service (`render.yaml`): the root `npm run build` builds the frontend, then the backend; in production the Express app serves `frontend/dist/frontend` statically and falls back to `index.html` for SPA routes. Environment variables are configured in the Render dashboard.
