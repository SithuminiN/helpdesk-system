# HelpDesk Pro – API Contract (Web + Mobile)

Owner: Backend 3. If an endpoint changes, update this file and tell the team the same day.

Error format, validation rules: see section "Rules" at the bottom.

## Web API

| Method & endpoint | Who | Request | Result |
|---|---|---|---|
| POST /api/auth/login | Everyone | email, password | 200 token + user(id,name,role). 401 Invalid email or password |
| POST /api/auth/register | Everyone | name, email, password | 201 new customer. 409 email exists |
| POST /api/auth/logout | Logged-in | – | 200 |
| POST /api/auth/forgot-password, /reset-password | Everyone | email; token, newPassword | 200. 400 token invalid/expired |
| GET, POST /api/users; PATCH /api/users/:id | Admin | name,email,role,active | 200/201 user. 409 email exists |
| GET, PATCH /api/profile | Logged-in | profile fields | 200 |
| GET, POST, PATCH /api/categories | All view; Admin manage | name, defaultAgentId, active | 200/201. 409 name exists |
| GET /api/priorities | Logged-in | – | 200 list |
| POST /api/tickets | Logged-in | title, description, categoryId, priorityId | 201 ticket with number. 400 |
| GET /api/tickets | Customer(own); Agent(assigned, queue); Admin(all) | optional status, priorityId, categoryId, assigneeId, from, to, search | 200 list |
| GET /api/tickets/:id | Owner, assigned Agent, Admin | – | 200 ticket + replies (internal notes staff only). 403, 404 |
| PATCH /api/tickets/:id/status | Agent(assigned); Admin | status | 200. 400 invalid change |
| PATCH /api/tickets/:id/assign | Admin; Agent(take, reassign own) | agentId | 200. 403, 404 |
| POST /api/tickets/:id/replies | Customer(own); Agent; Admin | message, isInternal(staff only) | 201. 403 customer internal note |
| POST /api/tickets/:id/attachments; GET /api/attachments/:id | Owner, Agent, Admin | file | 201. 400 too large/wrong type |
| POST /api/tickets/:id/reopen (E4); POST /api/tickets/:id/rating (E4) | Customer(own) | –; rating, comment | 200/201. 400 not Resolved |
| GET /api/notifications; PATCH /api/notifications/:id/read | Logged-in | – | 200 |
| GET /api/dashboard/summary | Admin, Agent, Customer | – | 200 counts by status, newToday, unassigned, overdue(E2) |
| GET /api/reports/tickets | Admin; Agent(own) | from,to,status,categoryId,priorityId,agentId | 200 rows, averageResolutionHours |
| GET /api/export/:report?format=xlsx\|pdf (E6) | Admin; Agent(own) | report filters | 200 file |
| GET, POST, PATCH /api/articles (E3) | All read; Admin, Agent write | title, body, categoryId, published | 200/201 |
| GET, POST /api/reply-templates (E5) | Agent; Admin | title, body | 200/201 |

## Mobile API (under /api/mobile)

| Method & endpoint | Who | Request | Result |
|---|---|---|---|
| POST /api/mobile/auth/login | Everyone | email, password | 200 accessToken, refreshToken, user. 401 |
| POST /api/mobile/auth/refresh | Logged-in | refreshToken | 200 new accessToken. 401 revoked/expired |
| POST /api/mobile/auth/logout | Logged-in | refreshToken | 200 token revoked |
| GET /api/mobile/tickets | Customer(own); Agent(assigned) | page, pageSize, status | 200 compact paginated list |
| POST /api/mobile/tickets | Logged-in | title, description, categoryId, priorityId | 201 ticket with number |
| GET /api/mobile/tickets/:id | Owner, assigned Agent | – | 200 ticket + replies (no internal notes for customers) |
| POST /api/mobile/tickets/:id/replies | Owner, assigned Agent | message, isInternal(agent only) | 201 |
| POST /api/mobile/tickets/:id/attachments | Owner, assigned Agent | image (multipart) | 201. 400 too large |
| PATCH /api/mobile/tickets/:id/status | Agent(assigned) | status | 200 |
| GET /api/mobile/categories, /priorities | Logged-in | – | 200 lists for create form |
| GET /api/mobile/notifications; PATCH .../:id/read | Logged-in | – | 200 |
| POST /api/mobile/device-token (E8) | Logged-in | token, platform | 200 registered |
| GET, PATCH /api/mobile/profile | Logged-in | profile fields | 200 |

## Rules

**Auth:** email+password required; wrong email or password → same message "Invalid email or password"; password ≥ 8 chars, stored hashed; tokens expire (e.g. 1 h), mobile refresh tokens last longer and can be revoked; inactive users cannot log in.

**Tickets:** title 5–150 chars, description required; category & priority must exist and be active; ticket number system-generated; Closed ticket cannot be edited; only Agent/Admin change status (customer may reopen Resolved, E4); attachments images/PDF ≤ 5 MB.

**Replies:** message required; only Agent/Admin post internal notes; internal notes never returned to customers (web or mobile); customer reply on "Waiting for Customer" → status back to "In Progress".

**Assignment:** only active Agents; Agent can take only unassigned ticket; every assignment change recorded in TicketHistory.

## Enum values used in JSON (UPPERCASE, same as Backend 2's schema)
Role: `CUSTOMER`, `AGENT`, `ADMIN`
Ticket status: `OPEN`, `IN_PROGRESS`, `WAITING_FOR_CUSTOMER`, `RESOLVED`, `CLOSED` (apps show friendly labels)

## Day-1 design decisions (agree with Backend 1 & 2, record here)
1. Prisma enums for Role (CUSTOMER, AGENT, ADMIN) and TicketStatus (OPEN, IN_PROGRESS, WAITING_FOR_CUSTOMER, RESOLVED, CLOSED)
2. Ticket numbers via DB sequence/counter table (TKT-0001), not "last + 1"
3. All times stored in UTC
4. Emails stored lowercase
5. Indexes from first migration: Ticket(status), Ticket(assignedAgentId,status), Ticket(customerId), TicketReply(ticketId,createdAt), Notification(userId,isRead)

## Error format (proposed – confirm with team)
```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Title must be 5–150 characters", "details": [] } }
```

## Reply templates
`GET, POST /api/reply-templates` (Agent, Admin): title (2-100 chars), body required. Returns `{id,title,body}`.

## Demo accounts (seed, fictional - demo only)
All use password `Demo@1234`: admin@helpdeskpro.test, agent1@helpdeskpro.test, agent2@helpdeskpro.test, customer1..3@helpdeskpro.test
