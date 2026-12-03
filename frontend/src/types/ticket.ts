export type Role = "CUSTOMER" | "AGENT" | "ADMIN";

export type TicketStatus =
  | "OPEN"
  | "IN_PROGRESS"
  | "WAITING_FOR_CUSTOMER"
  | "RESOLVED"
  | "CLOSED";

export const STATUS_LABELS: Record<TicketStatus, string> = {
  OPEN: "Open",
  IN_PROGRESS: "In Progress",
  WAITING_FOR_CUSTOMER: "Waiting for Customer",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
};

export interface Person {
  id: number;
  name: string;
  role: Role;
  active?: boolean;
}

export interface TicketReply {
  id: number;
  ticketId: number;
  authorId: number;
  author: Person;
  message: string;
  isInternal: boolean;
  createdAt: string;
}

export interface TicketHistory {
  id: number;
  ticketId: number;
  changedById: number | null;
  changedBy: Person | null;
  field: string;
  oldValue: string | null;
  newValue: string | null;
  changedAt: string;
}

export interface TicketRating {
  rating: number;
  comment: string | null;
  createdAt: string;
}

export interface ReplyTemplate {
  id: number;
  title: string;
  body: string;
  createdById: number;
  createdBy?: Person;
}

export interface NotificationItem {
  id: number;
  userId: number;
  ticketId: number;
  ticketNumber: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface TicketSummary {
  id: number;
  ticketNumber: string;
  title: string;
  status: TicketStatus;
  priority: { id: number; name: string };
  category: { id: number; name: string };
  customer: Person;
  assignedAgent: Person | null;
  createdAt: string;
  updatedAt: string;
}

export interface TicketDetail extends TicketSummary {
  description: string;
  replies: TicketReply[];
  history?: TicketHistory[];
  rating: TicketRating | null;
}

