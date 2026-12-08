# HelpDesk Pro: Frontend 4 (Dashboard, Reports and Admin)

Web screens owned by Frontend Intern 4: dashboard (DSH), reports and exports (DSH), users (USR-1), categories (USR-3), priorities (USR-5), knowledge base admin (KB-1, KB-4), overdue highlighting (SLA-5), and the integration test (`docs/frontend4-integration-checklist.md`).

React 18 + TypeScript + Vite + React Router. No UI or chart library.

## Run
```bash
cd frontend
npm install
npm run dev
```
With `VITE_API_URL` empty (default) the app uses built-in **sample data**. Log in with `admin@helpdesk.test`, `agent1@helpdesk.test` or `customer1@helpdesk.test`, password `Demo@1234`.
To use the real backend: copy `.env.example` to `.env`, set `VITE_API_URL=http://localhost:5000` (the backend address) and restart `npm run dev`. Do not commit `.env`.

## Which files are mine (commit these)
`src/pages/{Dashboard,Reports,Users,Categories,Priorities,ArticlesAdmin}Page.tsx`, `src/api/{dashboard,users,categories,articles}.ts`, `src/components/shared/`, `src/hooks/useFetch.ts`, `src/routes/frontend4Routes.tsx`, `src/types.ts`, `docs/frontend4-integration-checklist.md`.

## Not mine / temporary (do not merge into `development`)
`src/dev/` (temporary login and layout), `src/api/mock.ts` (sample backend), `src/App.tsx`, `src/main.tsx`.
Frontend 1 owns the shell, login, auth provider and the shared API client: when it lands, replace `src/api/client.ts` with theirs (keep the exported `request`, `download`, `qs`, `ApiError`) and mount `frontend4Routes` in the protected layout, using `frontend4Nav` for the role-aware menu. Their auth provider must supply `AuthContext` from `src/auth/AuthContext.tsx` (`user` with id, name, role; `token`).
`components/shared` may overlap with Frontend 2's table/form/modal components: agree on one version when merging.

## To confirm with Backend 1 / Backend 3 (assumptions in `src/types.ts`)
1. `GET /api/dashboard/summary` returns `{ byStatus: {<status>: n}, newToday, unassigned, overdue }`.
2. `GET /api/reports/tickets` returns `{ rows: [{ id, ticketNumber, title, status, category, priority, assignee, createdAt, dueAt, resolvedAt, overdue }], averageResolutionHours }`. Agent workload is calculated on the screen from these rows; ask for a workload field if the report grows large.
3. `GET /api/articles` returns unpublished articles too for Admin and Agent, and supports `?search=`.
4. Export: `GET /api/export/tickets?format=xlsx|pdf` plus the same filters, returning a file.
5. Sample mode exports a CSV, because real .xlsx / .pdf files come from the backend.
SLA hours shown on the Priorities screen are sample values and need stakeholder confirmation.

## Git (team workflow)
Branch from `development`, one branch per task (for example `feature/dashboard-ui`), open a pull request into `development`, never commit to `main`.
