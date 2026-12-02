# Mobile API - Test Results (Backend 3 + Flutter 1)

Automated: `cd backend && npx jest` (needs seeded test DB: `npx prisma migrate reset` then `npx prisma db seed`).
Manual: Postman collection `postman/HelpDeskPro-Mobile-API.postman_collection.json` and the Flutter app.

Fill one row per endpoint test. Result: PASS / FAIL. Attach screenshot name or Jest output in Evidence.

| Date | Endpoint | Scenario | Expected | Result | Tested by | Evidence / Notes |
|---|---|---|---|---|---|---|
| | POST /auth/login | valid customer | 200 tokens + user | | | |
| | POST /auth/login | wrong password | 401 Invalid email or password | | | |
| | POST /auth/refresh | valid / revoked token | 200 / 401 | | | |
| | POST /auth/logout | revokes refresh token | 200 | | | |
| | GET /tickets | paginated, own only | 200 | | | |
| | POST /tickets | valid / short title | 201 / 400 | | | |
| | GET /tickets/:id | owner / other customer | 200 / 403 | | | |
| | POST /tickets/:id/replies | customer / internal note | 201 / 403 | | | |
| | PATCH /tickets/:id/status | agent / customer / bad move | 200 / 403 / 400 | | | |
| | POST /tickets/:id/attachments | png / >5MB / txt | 201 / 400 / 400 | | | |
| | GET /notifications, PATCH read | list, mark read | 200 | | | |
| | POST /device-token | valid / bad platform | 200 / 400 | | | |
| | GET, PATCH /profile | read, update name | 200 | | | |

## Defects found
| # | Date | Endpoint | Problem | Reported to | Status |
|---|---|---|---|---|---|
