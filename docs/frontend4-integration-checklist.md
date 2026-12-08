# Frontend 4: core integration test and demo workflow

Run with the real backend (`VITE_API_URL` set) and the seeded demo accounts. Tick each line; log any failure as a defect with the screen, role and steps.

## Core test (Day 4 checkpoint)
- [ ] Customer logs in, creates a ticket (web). It appears in the ticket list with status Open and a TKT number.
- [ ] Admin logs in. Dashboard "Unassigned" and "New today" went up by 1.
- [ ] Admin assigns the ticket to an agent. "Unassigned" went down by 1; agent workload shows the ticket.
- [ ] Agent replies and changes status to In Progress. Status bar on the dashboard moved one ticket from Open to In Progress.
- [ ] Customer sees the reply; internal notes are NOT visible to the customer.
- [ ] Dashboard numbers match the ticket list counts for every status.

## My screens (Day 8 / Day 9)
- [ ] Dashboard for Admin, Agent and Customer shows only what that role should see.
- [ ] Reports: each filter (date range, status, category, priority, agent) returns only matching tickets; clear resets.
- [ ] Reports: "From" after "To" shows an error and does not call the API.
- [ ] Reports: Export Excel and Export PDF download a real file that opens; the contents match the screen.
- [ ] Reports: Agent sees only their own tickets and has no Agent filter. Customer cannot open /reports.
- [ ] Users: add, edit, change role, deactivate and activate. Deactivated user cannot log in. Duplicate email shows an error.
- [ ] Users: Admin cannot deactivate their own account. Non-admins cannot open /admin/users (also check the API returns 403).
- [ ] Categories: add, edit, set default agent, deactivate. Duplicate name shows an error. Active categories appear in the new-ticket form.
- [ ] Priorities: four levels shown.
- [ ] Knowledge base admin: create, edit, publish, unpublish, search. Customers only see published articles.
- [ ] Overdue: an overdue ticket is highlighted on the dashboard and in the report table.
- [ ] Every screen shows a loading state, an empty state, and an error message with Try again when the backend is stopped.

## Demo workflow (Day 8, repeated Day 9)
Customer raises a ticket → Admin assigns it → Agent replies, adds an internal note, resolves it → Admin opens the dashboard and the report, exports Excel → Admin adds a category and a knowledge base article.
