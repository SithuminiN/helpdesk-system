# HelpDesk Pro

Helpdesk system: React web app, Flutter mobile app, Node.js + Express + TypeScript + Prisma + PostgreSQL backend.
10-day Phase 1 delivery (23 Nov - 7 Dec 2026). This README covers the **backend / mobile API** (Backend 3).

## Folder structure
```
src/        Express API (index.ts, routes, middleware, services; mobile API under src/routes/mobile)
prisma/     schema.prisma, migrations, seed.ts
tests/      Jest + Supertest tests for the mobile API
docs/       API contract, schema proposal, test results, wiring notes
postman/    Postman collection for the mobile API
backend-2/  Backend 2's ticket module
```

## Run the backend
```bash
npm install
cp .env.example .env        # set DATABASE_URL, JWT_SECRET (see docs/mobile-wiring.md for extra variables)
npx prisma migrate dev
npx prisma db seed          # fictional demo data
npm run dev                 # http://localhost:3000
```
Environment: `DATABASE_URL`, `JWT_SECRET`, `ACCESS_TOKEN_TTL=1h`, `REFRESH_TOKEN_DAYS=30`, `UPLOAD_DIR=uploads`, optional test-email: `SMTP_HOST=localhost`, `SMTP_PORT=1025` (MailHog UI: http://localhost:8025).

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

## Testing
`npx prisma migrate reset && npx prisma db seed && npx jest` (test database only). Manual results: [docs/test-results.md](docs/test-results.md).

## Known limitations
- Push notifications: device tokens are stored (E8) but no push message is sent yet; in-app notifications and test-inbox email only.
- Email goes to a test inbox only (MailHog / Mailtrap); no real mail server is configured.
- Mobile refresh token is not rotated on refresh; it stays valid until it expires or the user logs out.
- No rate limiting on login (brute-force protection) in Phase 1.
- Attachments: mobile upload accepts JPG/PNG/WEBP only (max 5 MB); PDF upload is web only.
- Mobile profile can change the name only; email and password change are not included.
- Tests are integration tests that need a seeded test database; they are not run automatically (no CI yet).
- Status transition rules and ticket-number generation must stay identical to the web API (Backend 2).
