const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
const TOKEN_KEY = "token";

export type FieldError = { field: string; message: string };

export class ApiError extends Error {
  status: number;
  fieldErrors: FieldError[];
  constructor(message: string, status = 0, fieldErrors: FieldError[] = []) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export const tokenStore = {
  get: () => (typeof window === "undefined" ? null : window.localStorage.getItem(TOKEN_KEY)),
  set: (t: string) => window.localStorage.setItem(TOKEN_KEY, t),
  clear: () => window.localStorage.removeItem(TOKEN_KEY),
};

export function getErrorMessage(err: unknown, fallback = "Something went wrong"): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error) return err.message;
  return fallback;
}

export function getFieldError(err: unknown, field: string): string | undefined {
  return err instanceof ApiError ? err.fieldErrors.find((e) => e.field === field)?.message : undefined;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { extraHeaders?: Record<string, string> } = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const token = tokenStore.get();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  Object.entries(options.extraHeaders || {}).forEach(([k, v]) => headers.set(k, v));

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, { ...options, headers, cache: "no-store" });
  } catch {
    throw new ApiError("Cannot reach the server. Check your connection and try again.", 0);
  }

  let json: any = null;
  try {
    json = await res.json();
  } catch {
    /* empty or non-JSON body */
  }

  if (!res.ok || json?.success === false) {
    if (res.status === 401 && typeof window !== "undefined") {
      window.dispatchEvent(new Event("auth:unauthorized"));
    }
    const message =
      json?.message ||
      json?.error?.message ||
      (res.status === 403 ? "You are not allowed to do this." : "") ||
      (res.status >= 500 ? "Server error. Please try again later." : "Request failed");
    throw new ApiError(message, res.status, json?.errors || []);
  }

  // Supports { success, data } and plain JSON responses
  return (json && "data" in json ? json.data : json) as T;
}