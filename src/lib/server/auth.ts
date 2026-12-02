import { NextResponse } from "next/server";
import type { ApiFieldError, UserSummary } from "@/types/helpdesk";
import { getStore, type StoredTicket } from "@/lib/server/store";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function fail(
  message: string,
  status = 400,
  errors?: ApiFieldError[]
) {
  return NextResponse.json(
    {
      success: false,
      message,
      ...(errors && errors.length > 0 ? { errors } : {}),
    },
    { status }
  );
}

export function resolveCurrentUser(request: Request): UserSummary | null {
  const store = getStore();
  const demoUserId = request.headers.get("x-demo-user-id");

  if (demoUserId) {
    const found = store.users.find((u) => u.id === demoUserId);
    if (found && found.active) return found;
  }

  // Default to Agent Nimali Silva if no header provided
  return store.users.find((u) => u.id === "user-agent-1") || null;
}

export function canViewTicket(
  user: UserSummary,
  ticket: StoredTicket
): boolean {
  if (user.role === "Admin") return true;
  if (user.role === "Customer") return ticket.customerId === user.id;
  // Agent sees assigned tickets and unassigned queue
  return ticket.assignedAgentId === user.id || ticket.assignedAgentId === null;
}

