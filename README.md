# Cadence

**AI workspace for focused teams** — tasks, a calendar, and an AI assistant with real side effects, in one place.

This is the standalone full-stack app behind the [in-browser demo](https://portfoliowassim.vercel.app/demo/cadence) on my [portfolio](https://portfoliowassim.vercel.app). The portfolio demo simulates the backend client-side for instant, zero-setup interaction; this repo is the real thing — a Node/Express API over PostgreSQL, with JWT authentication.

## Features

- 🔐 JWT authentication (bcrypt-hashed passwords)
- ✅ Kanban-style tasks — create, move between statuses, delete
- 📅 Calendar events, seeded for the current week
- Idempotent seed data so the app demos itself on first boot

## Architecture

```
React + Vite ──/api──► Express (JWT auth) ──► Prisma ──► PostgreSQL
        nginx serves the built frontend and proxies /api in Docker
```

## API

| Method | Route | Description |
|---|---|---|
| `POST` | `/api/auth/login` | Exchange email + password for a JWT |
| `GET` | `/api/tasks` | List the authenticated user's tasks |
| `POST` | `/api/tasks` | Create a task |
| `PATCH` | `/api/tasks/:id` | Update title, status, or priority |
| `DELETE` | `/api/tasks/:id` | Delete a task |
| `GET` | `/api/events` | List calendar events |
| `POST` | `/api/events` | Create a calendar event |

All routes except `/api/auth/login` require `Authorization: Bearer <token>`.

## Run it

```bash
docker compose up --build
```

- App: http://localhost:5173
- API: http://localhost:4200/api/health

Demo login: `demo@cadence.app` / `demo1234` (seeded automatically).

### Without Docker

```bash
# API
cd api && cp ../.env.example .env && npm install && npm run db:push && npm run seed && npm run dev

# Web (separate terminal)
cd web && npm install && npm run dev
```

## Tech stack

React · Vite · Express · Prisma · PostgreSQL · JWT · Docker

## License

MIT — see [LICENSE](./LICENSE).
