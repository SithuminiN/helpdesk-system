import type { ApiFieldError, ApiResponse } from "@/types/helpdesk";

export class ApiClientError extends Error {
  status: number;
  errors?: ApiFieldError[];

  constructor(message: string, status: number, errors?: ApiFieldError[]) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.errors = errors;
  }
}

const BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");

let activeDemoUserId = "user-agent-1";
let authToken: string | null = null;

export function setActiveDemoUserId(userId: string) {
  activeDemoUserId = userId;
}

export function getActiveDemoUserId(): string {
  return activeDemoUserId;
}

export function setAuthToken(token: string | null) {
  authToken = token;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${BASE_URL}${path}`;
  const headers = new Headers(options.headers);

  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  // Standard Bearer token if integrated with external Express auth
  if (authToken) {
    headers.set("Authorization", `Bearer ${authToken}`);
  } else if (typeof window !== "undefined") {
    const storedToken = window.localStorage.getItem("helpdesk_token");
    if (storedToken) {
      headers.set("Authorization", `Bearer ${storedToken}`);
    }
  }

  // Demo user header for standalone Frontend 3 testing against Next.js API routes
  const currentDemoUser =
    typeof window !== "undefined"
      ? window.localStorage.getItem("helpdesk_demo_user_id") || activeDemoUserId
      : activeDemoUserId;
  headers.set("x-demo-user-id", currentDemoUser);

  const response = await fetch(url, {
    ...options,
    headers,
    cache: "no-store",
  });

  let payload: ApiResponse<T> | null = null;
  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new ApiClientError(
      "Unexpected server response. Please try again.",
      response.status
    );
  }

  if (!response.ok || !payload || !payload.success) {
    const message =
      payload && !payload.success
        ? payload.message
        : `Request failed with status ${response.status}`;
    const errors = payload && !payload.success ? payload.errors : undefined;
    throw new ApiClientError(message, response.status, errors);
  }

  return payload.data;
}

