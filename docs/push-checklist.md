# Push checklist (Backend 3)

Repo: https://github.com/SithuminiN/helpdesk-system.git | Branch: feature/backend3-mobile-api

Layout: Backend 1 uses the repo ROOT (`src/`, `prisma/`), Backend 2 uses `backend-2/`. Backend 3 files are now in the root layout too.

- [ ] Remove the old `backend/` folder pushed earlier (`git rm -r backend`)
- [ ] Do NOT overwrite Backend 1's `package.json`, `src/index.ts`, `prisma/schema.prisma`, `.gitignore`, `.env.example`
- [ ] Team agrees one schema (docs/schema-proposal.prisma + Backend 2 models)
- [ ] `src/index.ts` mounts `/api/mobile` and `/api/reply-templates`, errorHandler last (docs/mobile-wiring.md)
- [ ] `.env` is NOT committed; `uploads/` is ignored
- [ ] `npx tsc --noEmit`, `npx prisma db seed`, `npx jest` pass on a test DB
- [ ] Open a Pull Request to `main`, ask Backend 1 / 2 and the supervisor to review
