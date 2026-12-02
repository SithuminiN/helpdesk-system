# HelpDesk Pro

Helpdesk system: React web app, Flutter mobile app, Node.js + Express + TypeScript + Prisma + PostgreSQL backend.
10-day Phase 1 delivery (23 Nov - 7 Dec 2026). This README covers the **backend / mobile API** (Backend 3).

## Folder structure
```
backend/   Express API (web + mobile), Prisma schema, seed
frontend/  React web app
mobile/    Flutter app
docs/      API contract and design decisions
postman/   Postman collection for the mobile API
```

## Run the backend
```bash
cd backend
npm install
cp .env.example .env        # set DATABASE_URL, JWT_SECRET
npx prisma migrate dev
npx prisma db seed          # fictional demo data
npm run dev                 # http://localhost:3000
```
Environment: `DATABASE_URL`, `JWT_SECRET`, `ACCESS_TOKEN_TTL=1h`, `REFRESH_TOKEN_DAYS=30`, `UPLOAD_DIR=uploads`.

## Demo accounts (fictional, demo only)
Password for all: `Demo@1234`

| Role | Email |
|---|---|
| Admin | admin@helpdeskpro.test |
| Agent | agent1@helpdeskpro.test, agent2@helpdeskpro.test |
| Customer | customer1@helpdeskpro.test ... customer3@helpdeskpro.test |

## Mobile API (`/api/mobile`)
Full details: [docs/api-contract.md](docs/api-contract.md). Postman: `postman/HelpDeskPro-Mobile-API.postman_collection.json` (import, run *Login* first - the token is saved automatically).

| Endpoint | Notes |
|---|---|
| POST /auth/login, /auth/refresh, /auth/logout | access token (JWT) + refresh token |
| GET /categories, /priorities | for the create-ticket form |
| GET, POST /tickets; GET /tickets/:id | paginated list (`page`, `pageSize`, `status`) |
| POST /tickets/:id/replies | `isInternal` agent/admin only |
| PATCH /tickets/:id/status | assigned agent / admin |
| POST /tickets/:id/attachments | multipart `file`, JPG/PNG/WEBP, max 5 MB |
| GET /notifications; PATCH /notifications/:id/read | includes `unreadCount` |
| POST /device-token | `token`, `platform` (android/ios) |
| GET, PATCH /profile | name only |

All protected endpoints need `Authorization: Bearer <accessToken>`.

Error format: `{ "error": { "code": "VALIDATION_ERROR", "message": "..." } }`

## Known limitations
_(fill in at the end of Phase 1)_
