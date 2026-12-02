# HelpDesk Pro — Frontend 3 (Next.js + Node.js)

This repository implements **Frontend 3 (Conversation & Assignment)** for **HelpDesk Pro** using **Next.js (App Router)**, **React**, **TypeScript**, and **Node.js API routes**.

## Implemented Frontend 3 Features

- **Conversation Thread (`ConversationThread.tsx`)**: Chronological message thread showing the initial ticket request, public replies, and staff-only internal notes with local timestamps converted from UTC.
- **Reply Box & Internal Notes (`ReplyComposer.tsx`)**:
  - Validation for required message and disabled state on `Closed` tickets.
  - **Internal Note toggle** (visible to `Agent` and `Admin` only; internal notes are stripped by the API for `Customer`).
  - **Waiting for Customer flow**: When a `Customer` replies to a `Waiting for Customer` ticket, status automatically moves back to `In Progress`.
  - **Saved Reply Templates picker (E5)**: Staff can insert saved templates with `{{customerName}}` and `{{ticketNumber}}` placeholders.
- **Assignment Controls (`AssignmentControls.tsx`)**:
  - **Take from Queue** button for `Agent` on unassigned tickets.
  - **Assign / Reassign** selector (`Admin` can assign/reassign any non-closed ticket to active agents or unassign; `Agent` can reassign own assigned tickets).
- **Status Change Dropdown (`StatusDropdown.tsx`)**:
  - Assigned `Agent` and `Admin` can change status (`Open`, `In Progress`, `Waiting for Customer`, `Resolved`, `Closed`).
- **Ticket History Timeline (`TicketHistoryTimeline.tsx`)**:
  - Vertical audit timeline recording status, assignment, reopen, and rating changes with actor, role, old/new values, and local time.
- **Reopen & Customer Rating (`ReopenAndRatingPanel.tsx`, E4)**:
  - `Customer` (owner) can reopen a `Resolved` ticket or submit a 1–5 star rating with an optional comment.
- **Saved Reply Templates Manager (`/reply-templates`, E5)**:
  - Staff-only CRUD screen for saved reply templates.
- **Notifications (`/notifications` & `NotificationBellPanel.tsx`)**:
  - In-app notifications for replies, status changes, and ticket assignments with mark-as-read support.
- **Demo Role Switcher (`TopNavBar.tsx`)**:
  - Switch between `Customer`, `Agent`, and `Admin` accounts in the header to test role permissions and API enforcement immediately.

## Running Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Connecting to the Team's Express Backend

Set `NEXT_PUBLIC_API_URL` in `.env.local` (see `.env.example`) to your Express backend base URL (e.g., `http://localhost:5000`). When `NEXT_PUBLIC_API_URL` is unset, the built-in Next.js Node.js API routes under `src/app/api/*` handle requests using the Section 12 & 13 response format.

