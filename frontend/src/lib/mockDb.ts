import type {
  NotificationItem,
  Person,
  ReplyTemplate,
  TicketDetail,
  TicketHistory,
  TicketRating,
  TicketReply,
  TicketStatus,
  TicketSummary,
} from "@/types/ticket";

interface StoredTicket {
  id: number;
  ticketNumber: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: { id: number; name: string };
  category: { id: number; name: string };
  customerId: number;
  assignedAgentId: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface MockDb {
  nextId: number;
  users: Person[];
  tickets: StoredTicket[];
  replies: TicketReply[];
  history: TicketHistory[];
  ratings: Record<number, TicketRating>;
  templates: ReplyTemplate[];
  notifications: NotificationItem[];
}

function hoursAgo(h: number) {
  return new Date(Date.now() - h * 3600 * 1000).toISOString();
}

function createSeedDb(): MockDb {
  const users: Person[] = [
    { id: 1, name: "Kavindu Perera", role: "CUSTOMER", active: true },
    { id: 2, name: "Nimali Silva", role: "AGENT", active: true },
    { id: 3, name: "Kasun Fernando", role: "AGENT", active: true },
    { id: 4, name: "Tharindu Jayawardena", role: "ADMIN", active: true },
  ];

  const tickets: StoredTicket[] = [
    {
      id: 1,
      ticketNumber: "TKT-0001",
      title: "Unable to download monthly invoice PDF",
      description:
        "When I click Download Invoice, it shows a blank page. Please check.",
      status: "OPEN",
      priority: { id: 3, name: "High" },
      category: { id: 2, name: "Billing" },
      customerId: 1,
      assignedAgentId: null,
      createdAt: hoursAgo(5),
      updatedAt: hoursAgo(5),
    },
    {
      id: 2,
      ticketNumber: "TKT-0002",
      title: "Login OTP SMS delayed by 15 minutes",
      description:
        "The OTP code arrives late and expires before I can sign in.",
      status: "IN_PROGRESS",
      priority: { id: 2, name: "Medium" },
      category: { id: 3, name: "Account" },
      customerId: 1,
      assignedAgentId: 2,
      createdAt: hoursAgo(18),
      updatedAt: hoursAgo(2),
    },
    {
      id: 3,
      ticketNumber: "TKT-0003",
      title: "Webhook signature mismatch on staging",
      description: "Our staging webhook started failing HMAC verification.",
      status: "WAITING_FOR_CUSTOMER",
      priority: { id: 3, name: "High" },
      category: { id: 1, name: "Technical" },
      customerId: 1,
      assignedAgentId: 3,
      createdAt: hoursAgo(24),
      updatedAt: hoursAgo(3),
    },
    {
      id: 4,
      ticketNumber: "TKT-0004",
      title: "CSV export missing special characters",
      description: "Names with non-ASCII characters appear garbled in Excel.",
      status: "RESOLVED",
      priority: { id: 1, name: "Low" },
      category: { id: 1, name: "Technical" },
      customerId: 1,
      assignedAgentId: 2,
      createdAt: hoursAgo(48),
      updatedAt: hoursAgo(4),
    },
    {
      id: 5,
      ticketNumber: "TKT-0005",
      title: "Add secondary billing email address",
      description: "Please add accounts@example.com to monthly receipts.",
      status: "CLOSED",
      priority: { id: 1, name: "Low" },
      category: { id: 4, name: "General" },
      customerId: 1,
      assignedAgentId: 3,
      createdAt: hoursAgo(72),
      updatedAt: hoursAgo(24),
    },
  ];

  const replies: TicketReply[] = [
    {
      id: 1,
      ticketId: 2,
      authorId: 2,
      author: users[1],
      message: "Hi Kavindu, we are checking the SMS gateway logs right now.",
      isInternal: false,
      createdAt: hoursAgo(12),
    },
    {
      id: 2,
      ticketId: 2,
      authorId: 2,
      author: users[1],
      message: "Internal note: Switched SMS fallback route for Dialog numbers.",
      isInternal: true,
      createdAt: hoursAgo(8),
    },
    {
      id: 3,
      ticketId: 2,
      authorId: 1,
      author: users[0],
      message: "Thanks Nimali! Please let me know when I can test again.",
      isInternal: false,
      createdAt: hoursAgo(2),
    },
    {
      id: 4,
      ticketId: 3,
      authorId: 3,
      author: users[2],
      message: "Could you send a test webhook and share the timestamp?",
      isInternal: false,
      createdAt: hoursAgo(3),
    },
    {
      id: 5,
      ticketId: 4,
      authorId: 2,
      author: users[1],
      message: "We deployed the UTF-8 BOM fix. Please check and confirm.",
      isInternal: false,
      createdAt: hoursAgo(4),
    },
  ];

  const history: TicketHistory[] = [
    {
      id: 1,
      ticketId: 2,
      changedById: 4,
      changedBy: users[3],
      field: "assignedAgentId",
      oldValue: null,
      newValue: "Nimali Silva",
      changedAt: hoursAgo(16),
    },
    {
      id: 2,
      ticketId: 2,
      changedById: 2,
      changedBy: users[1],
      field: "status",
      oldValue: "OPEN",
      newValue: "IN_PROGRESS",
      changedAt: hoursAgo(12),
    },
    {
      id: 3,
      ticketId: 3,
      changedById: 3,
      changedBy: users[2],
      field: "status",
      oldValue: "IN_PROGRESS",
      newValue: "WAITING_FOR_CUSTOMER",
      changedAt: hoursAgo(3),
    },
    {
      id: 4,
      ticketId: 4,
      changedById: 2,
      changedBy: users[1],
      field: "status",
      oldValue: "IN_PROGRESS",
      newValue: "RESOLVED",
      changedAt: hoursAgo(4),
    },
  ];

  const ratings: Record<number, TicketRating> = {
    5: {
      rating: 5,
      comment: "Quick and helpful support!",
      createdAt: hoursAgo(30),
    },
  };

  const templates: ReplyTemplate[] = [
    {
      id: 1,
      title: "Investigation Started",
      body: "Hi, thank you for contacting HelpDesk Pro. We are investigating your ticket and will update you shortly.",
      createdById: 2,
      createdBy: users[1],
    },
    {
      id: 2,
      title: "Request More Info",
      body: "Could you please share a screenshot or exact steps to reproduce this issue so we can resolve it faster?",
      createdById: 3,
      createdBy: users[2],
    },
    {
      id: 3,
      title: "Issue Resolved",
      body: "This issue has been resolved. Please verify on your end, and feel free to reopen the ticket if you still need help.",
      createdById: 4,
      createdBy: users[3],
    },
  ];

  const notifications: NotificationItem[] = [
    {
      id: 1,
      userId: 1,
      ticketId: 3,
      ticketNumber: "TKT-0003",
      message: "Kasun Fernando replied to TKT-0003 (Waiting for Customer).",
      isRead: false,
      createdAt: hoursAgo(3),
    },
    {
      id: 2,
      userId: 1,
      ticketId: 4,
      ticketNumber: "TKT-0004",
      message: "TKT-0004 was marked as Resolved by Nimali Silva.",
      isRead: false,
      createdAt: hoursAgo(4),
    },
    {
      id: 3,
      userId: 2,
      ticketId: 2,
      ticketNumber: "TKT-0002",
      message: "Kavindu Perera replied on TKT-0002.",
      isRead: false,
      createdAt: hoursAgo(2),
    },
  ];

  return {
    nextId: 100,
    users,
    tickets,
    replies,
    history,
    ratings,
    templates,
    notifications,
  };
}

const g = globalThis as unknown as { __simpleHelpdeskDb?: MockDb };

export function getDb(): MockDb {
  if (!g.__simpleHelpdeskDb) {
    g.__simpleHelpdeskDb = createSeedDb();
  }
  return g.__simpleHelpdeskDb;
}

export function canViewTicket(user: Person, t: StoredTicket): boolean {
  if (user.role === "ADMIN") return true;
  if (user.role === "CUSTOMER") return t.customerId === user.id;
  return t.assignedAgentId === user.id || t.assignedAgentId === null;
}

export function toTicketSummary(db: MockDb, t: StoredTicket): TicketSummary {
  const customer = db.users.find((u) => u.id === t.customerId)!;
  const assignedAgent = t.assignedAgentId
    ? db.users.find((u) => u.id === t.assignedAgentId) || null
    : null;
  return {
    id: t.id,
    ticketNumber: t.ticketNumber,
    title: t.title,
    status: t.status,
    priority: t.priority,
    category: t.category,
    customer,
    assignedAgent,
    createdAt: t.createdAt,
    updatedAt: t.updatedAt,
  };
}

export function toTicketDetail(
  db: MockDb,
  t: StoredTicket,
  viewer: Person
): TicketDetail {
  const isCustomer = viewer.role === "CUSTOMER";
  const replies = db.replies
    .filter((r) => r.ticketId === t.id && (!isCustomer || !r.isInternal))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  const history = isCustomer
    ? undefined
    : db.history
        .filter((h) => h.ticketId === t.id)
        .sort((a, b) => a.changedAt.localeCompare(b.changedAt));

  return {
    ...toTicketSummary(db, t),
    description: t.description,
    replies,
    history,
    rating: db.ratings[t.id] || null,
  };
}

