import { apiRequest } from "@/lib/api/client";
import type {
  NotificationItem,
  ReplyTemplate,
  TicketDetail,
  TicketRating,
  TicketReply,
  TicketStatus,
  TicketSummary,
  UserSummary,
} from "@/types/helpdesk";

export const frontend3Api = {
  getTickets: () => apiRequest<TicketSummary[]>("/api/tickets"),

  getTicketById: (ticketId: string) =>
    apiRequest<TicketDetail>(`/api/tickets/${encodeURIComponent(ticketId)}`),

  addReply: (
    ticketId: string,
    payload: { message: string; isInternal: boolean }
  ) =>
    apiRequest<{
      reply: TicketReply;
      ticket: TicketDetail;
    }>(`/api/tickets/${encodeURIComponent(ticketId)}/replies`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  changeStatus: (ticketId: string, status: TicketStatus) =>
    apiRequest<TicketDetail>(
      `/api/tickets/${encodeURIComponent(ticketId)}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }
    ),

  assignTicket: (ticketId: string, agentId: string | null) =>
    apiRequest<TicketDetail>(
      `/api/tickets/${encodeURIComponent(ticketId)}/assign`,
      {
        method: "PATCH",
        body: JSON.stringify({ agentId }),
      }
    ),

  reopenTicket: (ticketId: string, reason?: string) =>
    apiRequest<TicketDetail>(
      `/api/tickets/${encodeURIComponent(ticketId)}/reopen`,
      {
        method: "POST",
        body: JSON.stringify({ reason: reason?.trim() || undefined }),
      }
    ),

  submitRating: (
    ticketId: string,
    payload: { rating: number; comment?: string }
  ) =>
    apiRequest<{ rating: TicketRating; ticket: TicketDetail }>(
      `/api/tickets/${encodeURIComponent(ticketId)}/rating`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    ),

  getAgents: () => apiRequest<UserSummary[]>("/api/users?role=Agent&active=true"),

  getDemoUsers: () => apiRequest<UserSummary[]>("/api/users"),

  getReplyTemplates: () => apiRequest<ReplyTemplate[]>("/api/reply-templates"),

  createReplyTemplate: (payload: { title: string; body: string }) =>
    apiRequest<ReplyTemplate>("/api/reply-templates", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateReplyTemplate: (
    templateId: string,
    payload: { title: string; body: string }
  ) =>
    apiRequest<ReplyTemplate>(
      `/api/reply-templates/${encodeURIComponent(templateId)}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    ),

  deleteReplyTemplate: (templateId: string) =>
    apiRequest<{ id: string }>(
      `/api/reply-templates/${encodeURIComponent(templateId)}`,
      {
        method: "DELETE",
      }
    ),

  getNotifications: () => apiRequest<NotificationItem[]>("/api/notifications"),

  markNotificationRead: (notificationId: string) =>
    apiRequest<NotificationItem>(
      `/api/notifications/${encodeURIComponent(notificationId)}/read`,
      {
        method: "PATCH",
      }
    ),

  markAllNotificationsRead: () =>
    apiRequest<NotificationItem[]>("/api/notifications/read-all", {
      method: "PATCH",
    }),
};

