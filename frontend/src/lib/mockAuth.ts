import type { AuthUser } from "@/context/AuthContext";

// TEMPORARY: delete once the backend is ready
export const MOCK_AUTH =
  process.env.NODE_ENV !== "production" &&
  process.env.NEXT_PUBLIC_MOCK_AUTH === "true";

const MOCK_PASSWORD = "password123";

const MOCK_USERS: AuthUser[] = [
  { id: 1, name: "Test Customer", email: "customer@test.com", role: "CUSTOMER" },
  { id: 2, name: "Test Agent", email: "agent@test.com", role: "AGENT" },
  { id: 3, name: "Test Admin", email: "admin@test.com", role: "ADMIN" },
];

export function mockLogin(email: string, password: string) {
  const user = MOCK_USERS.find((u) => u.email === email.trim().toLowerCase());
  if (!user || password !== MOCK_PASSWORD) {
    throw new Error("Invalid email or password");
  }
  return { token: `mock-token-${user.id}`, user };
}

export function mockMe(token: string) {
  return MOCK_USERS.find((u) => `mock-token-${u.id}` === token) ?? null;
}