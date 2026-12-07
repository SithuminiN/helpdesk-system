const BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}/api/auth${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.message || "Something went wrong");
  return json as T;
}

export interface AuthUser { id: string | number; name: string; email: string; role: string }

export const authApi = {
  login: (email: string, password: string) =>
    post<{ token: string; user: AuthUser }>("/login", { email, password }),
  register: (name: string, email: string, password: string) =>
    post<AuthUser>("/register", { name, email, password }),
  forgot: (email: string) =>
    post<{ message: string; resetToken?: string }>("/forgot-password", { email }),
  reset: (resetToken: string, newPassword: string) =>
    post<{ message: string }>("/reset-password", { resetToken, newPassword }),
};

export function saveSession(token: string, user: AuthUser) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}
export function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}
export function getStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try { return JSON.parse(localStorage.getItem("user") || "null"); } catch { return null; }
}