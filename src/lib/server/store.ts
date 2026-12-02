import type {
  AttachmentItem,
  CategorySummary,
  NotificationItem,
  PrioritySummary,
  ReplyTemplate,
  TicketDetail,
  TicketHistoryEntry,
  TicketRating,
  TicketReply,
  TicketStatus,
  TicketSummary,
  UserSummary,
} from "@/types/helpdesk";

export interface StoredTicket {
  id: string;
  ticketNumber: string;
  title: string;
  description: string;
  status: TicketStatus;
  customerId: string;
  categoryId: string;
  priorityId: string;
  assignedAgentId: string | null;
  createdAt: string;
  updatedAt: string;
  dueAt: string | null;
  resolvedAt: string | null;
  closedAt: string | null;
}

export interface HelpdeskStore {
  users: UserSummary[];
  categories: CategorySummary[];
  priorities: PrioritySummary[];
  tickets: StoredTicket[];
  replies: TicketReply[];
  history: TicketHistoryEntry[];
  attachments: AttachmentItem[];
  ratings: TicketRating[];
  replyTemplates: ReplyTemplate[];
  notifications: NotificationItem[];
}

function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 3600 * 1000).toISOString();
}

function hoursFromNow(hours: number): string {
  return new Date(Date.now() + hours * 3600 * 1000).toISOString();
}

function createInitialStore(): HelpdeskStore {
  const users: UserSummary[] = [
    {
      id: "user-customer-1",
      name: "Kavindu Perera",
      email: "kavindu@example.com",
      role: "Customer",
      active: true,
    },
    {
      id: "user-customer-2",
      name: "Amaya Wickramasinghe",
      email: "amaya@example.com",
      role: "Customer",
      active: true,
    },
    {
      id: "user-customer-3",
      name: "Dilshan Bandara",
      email: "dilshan@example.com",
      role: "Customer",
      active: true,
    },
    {
      id: "user-agent-1",
      name: "Nimali Silva",
      email: "nimali@helpdeskpro.local",
      role: "Agent",
      active: true,
    },
    {
      id: "user-agent-2",
      name: "Kasun Fernando",
      email: "kasun@helpdeskpro.local",
      role: "Agent",
      active: true,
    },
    {
      id: "user-agent-inactive",
      name: "Saman Perera (Inactive)",
      email: "saman@helpdeskpro.local",
      role: "Agent",
      active: false,
    },
    {
      id: "user-admin-1",
      name: "Tharindu Jayawardena",
      email: "tharindu@helpdeskpro.local",
      role: "Admin",
      active: true,
    },
  ];

  const categories: CategorySummary[] = [
    { id: "cat-tech", name: "Technical" },
    { id: "cat-billing", name: "Billing" },
    { id: "cat-account", name: "Account" },
    { id: "cat-general", name: "General" },
  ];

  const priorities: PrioritySummary[] = [
    { id: "pri-low", name: "Low", responseHours: 24, resolutionHours: 72 },
    { id: "pri-medium", name: "Medium", responseHours: 8, resolutionHours: 24 },
    { id: "pri-high", name: "High", responseHours: 4, resolutionHours: 12 },
    { id: "pri-urgent", name: "Urgent", responseHours: 1, resolutionHours: 4 },
  ];

  const tickets: StoredTicket[] = [
    {
      id: "tkt-1",
      ticketNumber: "TKT-0001",
      title: "Unable to download monthly invoice PDF from billing portal",
      description:
        "Every time I click 'Download Invoice' for November 2026, the browser opens a blank tab and returns a 502 error. Please help me get a copy of the invoice for our finance team.",
      status: "Open",
      customerId: "user-customer-1",
      categoryId: "cat-billing",
      priorityId: "pri-high",
      assignedAgentId: null,
      createdAt: hoursAgo(5),
      updatedAt: hoursAgo(5),
      dueAt: hoursFromNow(7),
      resolvedAt: null,
      closedAt: null,
    },
    {
      id: "tkt-2",
      ticketNumber: "TKT-0002",
      title: "Two-factor authentication SMS code delayed by 15 minutes",
      description:
        "When logging in from a new browser, the OTP SMS takes 15+ minutes to arrive and expires before I can enter it.",
      status: "In Progress",
      customerId: "user-customer-1",
      categoryId: "cat-account",
      priorityId: "pri-medium",
      assignedAgentId: "user-agent-1",
      createdAt: hoursAgo(18),
      updatedAt: hoursAgo(2),
      dueAt: hoursFromNow(6),
      resolvedAt: null,
      closedAt: null,
    },
    {
      id: "tkt-3",
      ticketNumber: "TKT-0003",
      title: "API webhook returning signature mismatch on staging environment",
      description:
        "Our staging webhook handler started failing HMAC verification after rotating the signing key yesterday. Could you verify whether the old key is still cached?",
      status: "Waiting for Customer",
      customerId: "user-customer-1",
      categoryId: "cat-tech",
      priorityId: "pri-high",
      assignedAgentId: "user-agent-2",
      createdAt: hoursAgo(26),
      updatedAt: hoursAgo(3),
      dueAt: hoursFromNow(9),
      resolvedAt: null,
      closedAt: null,
    },
    {
      id: "tkt-4",
      ticketNumber: "TKT-0004",
      title: "Exported CSV report missing UTF-8 characters for customer names",
      description:
        "Customer names with special characters appear garbled when opened in Excel. Looks like the UTF-8 BOM header is missing in the CSV response.",
      status: "Resolved",
      customerId: "user-customer-1",
      categoryId: "cat-tech",
      priorityId: "pri-low",
      assignedAgentId: "user-agent-1",
      createdAt: hoursAgo(48),
      updatedAt: hoursAgo(4),
      dueAt: hoursFromNow(24),
      resolvedAt: hoursAgo(4),
      closedAt: null,
    },
    {
      id: "tkt-5",
      ticketNumber: "TKT-0005",
      title: "Request to add secondary billing contact email",
      description:
        "Please add accounts@amaya-design.lk as a secondary recipient for monthly receipts.",
      status: "Closed",
      customerId: "user-customer-2",
      categoryId: "cat-general",
      priorityId: "pri-low",
      assignedAgentId: "user-agent-2",
      createdAt: hoursAgo(96),
      updatedAt: hoursAgo(30),
      dueAt: hoursAgo(24),
      resolvedAt: hoursAgo(40),
      closedAt: hoursAgo(30),
    },
    {
      id: "tkt-6",
      ticketNumber: "TKT-0006",
      title: "Production SSO login redirect loop for @company.lk domain",
      description:
        "Users on our corporate SSO are stuck in a redirect loop between /auth/callback and /login since 09:00 UTC.",
      status: "In Progress",
      customerId: "user-customer-3",
      categoryId: "cat-tech",
      priorityId: "pri-urgent",
      assignedAgentId: "user-agent-1",
      createdAt: hoursAgo(8),
      updatedAt: hoursAgo(1),
      dueAt: hoursAgo(4), // Overdue!
      resolvedAt: null,
      closedAt: null,
    },
  ];

  const replies: TicketReply[] = [
    {
      id: "rep-1",
      ticketId: "tkt-2",
      authorId: "user-agent-1",
      authorName: "Nimali Silva",
      authorRole: "Agent",
      message:
        "Hi Kavindu, thank you for reporting this. We are checking the SMS gateway delivery logs for your phone carrier right now.",
      isInternal: false,
      createdAt: hoursAgo(12),
    },
    {
      id: "rep-2",
      ticketId: "tkt-2",
      authorId: "user-agent-1",
      authorName: "Nimali Silva",
      authorRole: "Agent",
      message:
        "Internal check: Primary SMS provider had latency spikes on Dialog route. Escalated to Telecom Ops (#INC-402) and switched fallback route.",
      isInternal: true,
      createdAt: hoursAgo(8),
    },
    {
      id: "rep-3",
      ticketId: "tkt-2",
      authorId: "user-customer-1",
      authorName: "Kavindu Perera",
      authorRole: "Customer",
      message:
        "Thanks Nimali! Please let me know once the fallback route is active so I can test another sign-in.",
      isInternal: false,
      createdAt: hoursAgo(2),
    },
    {
      id: "rep-4",
      ticketId: "tkt-3",
      authorId: "user-agent-2",
      authorName: "Kasun Fernando",
      authorRole: "Agent",
      message:
        "Hi Kavindu, we cleared the edge cache for your staging tenant. Could you trigger a test webhook and share the X-Signature-256 header timestamp?",
      isInternal: false,
      createdAt: hoursAgo(3),
    },
    {
      id: "rep-5",
      ticketId: "tkt-4",
      authorId: "user-agent-1",
      authorName: "Nimali Silva",
      authorRole: "Agent",
      message:
        "We deployed a fix adding the UTF-8 BOM to all CSV exports. Please try downloading the report again and let us know if it looks good!",
      isInternal: false,
      createdAt: hoursAgo(4),
    },
    {
      id: "rep-6",
      ticketId: "tkt-5",
      authorId: "user-agent-2",
      authorName: "Kasun Fernando",
      authorRole: "Agent",
      message:
        "We have added accounts@amaya-design.lk as a secondary billing contact. Closing this request now.",
      isInternal: false,
      createdAt: hoursAgo(40),
    },
    {
      id: "rep-7",
      ticketId: "tkt-6",
      authorId: "user-agent-1",
      authorName: "Nimali Silva",
      authorRole: "Agent",
      message:
        "Internal note: Confirmed IdP ACS URL mismatch after their certificate renewal. Preparing hotfix config.",
      isInternal: true,
      createdAt: hoursAgo(1),
    },
  ];

  const history: TicketHistoryEntry[] = [
    {
      id: "hist-1",
      ticketId: "tkt-2",
      changedById: "user-admin-1",
      changedByName: "Tharindu Jayawardena",
      changedByRole: "Admin",
      field: "assignment",
      oldValue: "Unassigned",
      newValue: "Nimali Silva",
      changedAt: hoursAgo(16),
    },
    {
      id: "hist-2",
      ticketId: "tkt-2",
      changedById: "user-agent-1",
      changedByName: "Nimali Silva",
      changedByRole: "Agent",
      field: "status",
      oldValue: "Open",
      newValue: "In Progress",
      changedAt: hoursAgo(12),
    },
    {
      id: "hist-3",
      ticketId: "tkt-3",
      changedById: "user-agent-2",
      changedByName: "Kasun Fernando",
      changedByRole: "Agent",
      field: "assignment",
      oldValue: "Unassigned",
      newValue: "Kasun Fernando",
      changedAt: hoursAgo(20),
    },
    {
      id: "hist-4",
      ticketId: "tkt-3",
      changedById: "user-agent-2",
      changedByName: "Kasun Fernando",
      changedByRole: "Agent",
      field: "status",
      oldValue: "In Progress",
      newValue: "Waiting for Customer",
      changedAt: hoursAgo(3),
    },
    {
      id: "hist-5",
      ticketId: "tkt-4",
      changedById: "user-agent-1",
      changedByName: "Nimali Silva",
      changedByRole: "Agent",
      field: "status",
      oldValue: "In Progress",
      newValue: "Resolved",
      changedAt: hoursAgo(4),
    },
    {
      id: "hist-6",
      ticketId: "tkt-5",
      changedById: "user-agent-2",
      changedByName: "Kasun Fernando",
      changedByRole: "Agent",
      field: "status",
      oldValue: "Resolved",
      newValue: "Closed",
      changedAt: hoursAgo(30),
    },
  ];

  const attachments: AttachmentItem[] = [
    {
      id: "att-1",
      ticketId: "tkt-1",
      replyId: null,
      fileName: "invoice-502-error.png",
      filePath: "/uploads/invoice-502-error.png",
      fileType: "image/png",
      uploadedById: "user-customer-1",
      uploadedAt: hoursAgo(5),
    },
    {
      id: "att-2",
      ticketId: "tkt-6",
      replyId: null,
      fileName: "sso-har-trace.json",
      filePath: "/uploads/sso-har-trace.json",
      fileType: "application/json",
      uploadedById: "user-customer-3",
      uploadedAt: hoursAgo(8),
    },
  ];

  const ratings: TicketRating[] = [
    {
      id: "rat-1",
      ticketId: "tkt-5",
      rating: 5,
      comment: "Very fast and helpful support!",
      createdAt: hoursAgo(35),
    },
  ];

  const replyTemplates: ReplyTemplate[] = [
    {
      id: "tpl-1",
      title: "Greeting & Investigation Started",
      body: "Hi {{customerName}},\n\nThank you for reaching out regarding {{ticketNumber}}. I am looking into this issue now and will update you shortly with our findings.\n\nBest regards,\nHelpDesk Pro Support",
      createdById: "user-agent-1",
      createdByName: "Nimali Silva",
      createdAt: hoursAgo(72),
    },
    {
      id: "tpl-2",
      title: "Request Additional Details",
      body: "Hi {{customerName}},\n\nTo help us investigate {{ticketNumber}} faster, could you please share:\n1. The exact time the issue occurred\n2. Any screenshot or error message you see\n\nThank you!",
      createdById: "user-agent-2",
      createdByName: "Kasun Fernando",
      createdAt: hoursAgo(48),
    },
    {
      id: "tpl-3",
      title: "Issue Resolved Confirmation",
      body: "Hi {{customerName}},\n\nWe have applied a fix for {{ticketNumber}}. Please verify on your end and let us know if everything works as expected. If you need any further help, you can reopen this ticket anytime while it is Resolved.\n\nBest regards,\nHelpDesk Pro Support",
      createdById: "user-admin-1",
      createdByName: "Tharindu Jayawardena",
      createdAt: hoursAgo(24),
    },
  ];

  const notifications: NotificationItem[] = [
    {
      id: "notif-1",
      userId: "user-customer-1",
      ticketId: "tkt-3",
      ticketNumber: "TKT-0003",
      type: "reply",
      message:
        "Kasun Fernando replied to TKT-0003 and set status to Waiting for Customer.",
      isRead: false,
      createdAt: hoursAgo(3),
    },
    {
      id: "notif-2",
      userId: "user-customer-1",
      ticketId: "tkt-4",
      ticketNumber: "TKT-0004",
      type: "status",
      message: "Your ticket TKT-0004 was marked as Resolved by Nimali Silva.",
      isRead: false,
      createdAt: hoursAgo(4),
    },
    {
      id: "notif-3",
      userId: "user-agent-1",
      ticketId: "tkt-2",
      ticketNumber: "TKT-0002",
      type: "reply",
      message: "Kavindu Perera replied on TKT-0002.",
      isRead: false,
      createdAt: hoursAgo(2),
    },
    {
      id: "notif-4",
      userId: "user-agent-1",
      ticketId: "tkt-2",
      ticketNumber: "TKT-0002",
      type: "assignment",
      message: "Tharindu Jayawardena assigned TKT-0002 to you.",
      isRead: true,
      createdAt: hoursAgo(16),
    },
  ];

  return {
    users,
    categories,
    priorities,
    tickets,
    replies,
    history,
    attachments,
    ratings,
    replyTemplates,
    notifications,
  };
}

const globalForHelpdesk = globalThis as unknown as {
  __helpdeskStore?: HelpdeskStore;
};

export function getStore(): HelpdeskStore {
  if (!globalForHelpdesk.__helpdeskStore) {
    globalForHelpdesk.__helpdeskStore = createInitialStore();
  }
  return globalForHelpdesk.__helpdeskStore;
}

export function nextId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

export function isTicketOverdue(ticket: StoredTicket): boolean {
  if (!ticket.dueAt) return false;
  if (ticket.status === "Resolved" || ticket.status === "Closed") return false;
  return new Date(ticket.dueAt).getTime() < Date.now();
}

export function buildTicketSummary(
  store: HelpdeskStore,
  ticket: StoredTicket,
  viewerRole: UserSummary["role"]
): TicketSummary {
  const customer = store.users.find((u) => u.id === ticket.customerId)!;
  const category = store.categories.find((c) => c.id === ticket.categoryId)!;
  const priority = store.priorities.find((p) => p.id === ticket.priorityId)!;
  const assignedAgent = ticket.assignedAgentId
    ? store.users.find((u) => u.id === ticket.assignedAgentId) || null
    : null;

  const visibleReplies = store.replies.filter(
    (r) =>
      r.ticketId === ticket.id &&
      (viewerRole !== "Customer" || !r.isInternal)
  );

  return {
    id: ticket.id,
    ticketNumber: ticket.ticketNumber,
    title: ticket.title,
    status: ticket.status,
    priority,
    category,
    customer,
    assignedAgent,
    createdAt: ticket.createdAt,
    updatedAt: ticket.updatedAt,
    dueAt: ticket.dueAt,
    isOverdue: isTicketOverdue(ticket),
    replyCount: visibleReplies.length,
  };
}

export function buildTicketDetail(
  store: HelpdeskStore,
  ticket: StoredTicket,
  viewerRole: UserSummary["role"]
): TicketDetail {
  const customer = store.users.find((u) => u.id === ticket.customerId)!;
  const category = store.categories.find((c) => c.id === ticket.categoryId)!;
  const priority = store.priorities.find((p) => p.id === ticket.priorityId)!;
  const assignedAgent = ticket.assignedAgentId
    ? store.users.find((u) => u.id === ticket.assignedAgentId) || null
    : null;

  // Enforce Section 13: Internal notes are NEVER returned to a Customer by the API
  const replies = store.replies
    .filter(
      (r) =>
        r.ticketId === ticket.id &&
        (viewerRole !== "Customer" || !r.isInternal)
    )
    .sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

  const history = store.history
    .filter((h) => h.ticketId === ticket.id)
    .sort(
      (a, b) =>
        new Date(a.changedAt).getTime() - new Date(b.changedAt).getTime()
    );

  const attachments = store.attachments.filter((a) => a.ticketId === ticket.id);
  const rating = store.ratings.find((r) => r.ticketId === ticket.id) || null;

  return {
    ...ticket,
    customer,
    category,
    priority,
    assignedAgent,
    isOverdue: isTicketOverdue(ticket),
    replies,
    history,
    attachments,
    rating,
  };
}

