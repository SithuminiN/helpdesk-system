# How to wire Backend 3 (mobile API) into the app

Files are in the repo root layout: `src/`, `prisma/`, `tests/`.
My auth middleware is `src/middleware/mobileAuth.ts` (so it does not clash with Backend 1's `src/middleware/auth.ts`).

## 1. Schema
Backend 1 / 2 / 3 agree ONE schema first: see `docs/schema-proposal.prisma` (+ Backend 2's models). Then `npx prisma migrate dev` and `npx prisma generate`.

## 2. Mount in `src/index.ts`
```ts
import mobileRoutes from './routes/mobile';
import replyTemplateRoutes from './routes/replyTemplates';
import { errorHandler } from './middleware/errorHandler';

app.use(express.json());
app.use('/api/mobile', mobileRoutes);
app.use('/api/reply-templates', replyTemplateRoutes);
app.use(errorHandler); // LAST
```

## 3. Packages
`npm i express jsonwebtoken bcryptjs multer nodemailer @prisma/client`
`npm i -D @types/express @types/jsonwebtoken @types/bcryptjs @types/multer @types/nodemailer ts-node typescript jest ts-jest @types/jest supertest @types/supertest`
Scripts: `"test": "jest"`, and `"prisma": { "seed": "ts-node prisma/seed.ts" }` in package.json.

## 4. Environment (add to `.env`; JWT_SECRET must be the same one Backend 1 uses)
```
JWT_SECRET=...
ACCESS_TOKEN_TTL=1h
REFRESH_TOKEN_DAYS=30
UPLOAD_DIR=uploads
# test inbox only (MailHog: docker run -p 1025:1025 -p 8025:8025 mailhog/mailhog -> UI http://localhost:8025)
SMTP_HOST=
SMTP_PORT=1025
MAIL_FROM="HelpDesk Pro <noreply@helpdeskpro.test>"
```
Add `uploads/` to `.gitignore`.

## 5. Tests
Use a seeded TEST database only: `npx prisma migrate reset && npx prisma db seed && npm test`
