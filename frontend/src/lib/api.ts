import type {
  NotificationItem,
  Person,
  ReplyTemplate,
  TicketDetail,
  TicketStatus,
  TicketSummary,
} from "@/types/ticket";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");

let currentUserId = 2; // Default: Agent Nimali

export function setCurrentDemoUserId(id: number) {
  currentUserId = id;
  if (typeof window !== "undefined") {
    window.localStorage.setItem("helpdesk_user_id", String(id));
  }
}

export function getCurrentDemoUserId(): number {
  if (typeof window !== "undefined") {
    const saved = window.localStorage.getItem("helpdesk_user_id");
    if (saved) return Number(saved);
  }
  return currentUserId;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  // Send Bearer token if logged in via Frontend 1, plus demo user header for standalone mode
  if (typeof window !== "undefined") {
    const token = window.localStorage.getItem("token");
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }
  headers.set("x-demo-user-id", String(getCurrentDemoUserId()));

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.message || "Something went wrong");
  }
  return json.data as T;
}

export const ticketApi = {
  getUsers: () => request<Person[]>("/api/users"),
  getAgents: () => request<Person[]>("/api/users?role=AGENT&active=true"),

  getTickets: () => request<TicketSummary[]>("/api/tickets"),
  getTicket: (id: number) => request<TicketDetail>(`/api/tickets/${id}`),

  addReply: (id: number, message: string, isInternal: boolean) =>
    request(`/api/tickets/${id}/replies`, {
      method: "POST",
      body: JSON.stringify({ message, isInternal }),
    }),

  changeStatus: (id: number, status: TicketStatus) =>
    request<TicketDetail>(`/api/tickets/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  assignTicket: (id: number, agentId: number) =>
    request<TicketDetail>(`/api/tickets/${id}/assign`, {
      method: "PATCH",
      body: JSON.stringify({ agentId }),
    }),

  reopenTicket: (id: number) =>
    request<TicketDetail>(`/api/tickets/${id}/reopen`, {
      method: "POST",
    }),

  rateTicket: (id: number, rating: number, comment?: string) =>
    request(`/api/tickets/${id}/rating`, {
      method: "POST",
      body: JSON.stringify({ rating, comment }),
    }),

  getTemplates: () => request<ReplyTemplate[]>("/api/reply-templates"),
  createTemplate: (title: string, body: string) =>
    request<ReplyTemplate>("/api/reply-templates", {
      method: "POST",
      body: JSON.stringify({ title, body }),
    }),
  deleteTemplate: (id: number) =>
    request<{ id: number }>(`/api/reply-templates/${id}`, {
      method: "DELETE",
    }),

  getNotifications: () => request<NotificationItem[]>("/api/notifications"),
  markNotificationRead: (id: number) =>
    request<NotificationItem>(`/api/notifications/${id}/read`, {
      method: "PATCH",
    }),
};

