export type Role = "Customer" | "Agent" | "Admin";

export type TicketStatus =
  | "Open"
  | "In Progress"
  | "Waiting for Customer"
  | "Resolved"
  | "Closed";

export type PriorityName = "Low" | "Medium" | "High" | "Urgent";

export interface UserSummary {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
}

export interface CategorySummary {
  id: string;
  name: string;
}

export interface PrioritySummary {
  id: string;
  name: PriorityName;
  responseHours: number;
  resolutionHours: number;
}

export interface TicketReply {
  id: string;
  ticketId: string;
  authorId: string;
  authorName: string;
  authorRole: Role;
  message: string;
  isInternal: boolean;
  createdAt: string; // UTC ISO string
}

export interface TicketHistoryEntry {
  id: string;
  ticketId: string;
  changedById: string;
  changedByName: string;
  changedByRole: Role;
  field: "status" | "priority" | "assignment" | "reopen" | "rating";
  oldValue: string | null;
  newValue: string | null;
  changedAt: string; // UTC ISO string
}

export interface AttachmentItem {
  id: string;
  ticketId: string;
  replyId: string | null;
  fileName: string;
  filePath: string;
  fileType: string;
  uploadedById: string;
  uploadedAt: string;
}

export interface TicketRating {
  id: string;
  ticketId: string;
  rating: number; // 1 to 5
  comment: string | null;
  createdAt: string;
}

export interface ReplyTemplate {
  id: string;
  title: string;
  body: string;
  createdById: string;
  createdByName: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  ticketId: string;
  ticketNumber: string;
  type: "assignment" | "reply" | "status";
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface TicketSummary {
  id: string;
  ticketNumber: string;
  title: string;
  status: TicketStatus;
  priority: PrioritySummary;
  category: CategorySummary;
  customer: UserSummary;
  assignedAgent: UserSummary | null;
  createdAt: string;
  updatedAt: string;
  dueAt: string | null;
  isOverdue: boolean;
  replyCount: number;
}

export interface TicketDetail {
  id: string;
  ticketNumber: string;
  title: string;
  description: string;
  status: TicketStatus;
  customerId: string;
  categoryId: string;
  priorityId: string;
  assignedAgentId: string | null;
  customer: UserSummary;
  category: CategorySummary;
  priority: PrioritySummary;
  assignedAgent: UserSummary | null;
  createdAt: string;
  updatedAt: string;
  dueAt: string | null;
  resolvedAt: string | null;
  closedAt: string | null;
  isOverdue: boolean;
  replies: TicketReply[];
  history: TicketHistoryEntry[];
  attachments: AttachmentItem[];
  rating: TicketRating | null;
}

export interface ApiFieldError {
  field: string;
  message: string;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: ApiFieldError[];
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

