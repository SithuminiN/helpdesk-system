"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiRequest, tokenStore } from "@/lib/apiClient";
import type { Role } from "@/types/ticket";
import { MOCK_AUTH, mockLogin, mockMe } from "@/lib/mockAuth";

export interface AuthUser {
  id: number;
  name: string;
  email?: string;
  role: Role;
}

interface AuthValue {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

// Old backend used USER; the plan uses CUSTOMER
function normalize(u: any): AuthUser {
  const role = u.role === "USER" ? "CUSTOMER" : u.role;
  return { id: u.id, name: u.name, email: u.email, role };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

   useEffect(() => {
    const token = tokenStore.get();
    if (!token) {
      setLoading(false);
      return;
    }
    if (MOCK_AUTH) {
      setUser(mockMe(token));
      setLoading(false);
      return;
    }
    apiRequest<any>("/api/auth/me")
      .then((u) => setUser(normalize(u)))
      .catch(() => tokenStore.clear())
      .finally(() => setLoading(false));
  }, []);

  // Any 401 from the API logs the user out
  useEffect(() => {
    const onUnauthorized = () => {
      if (MOCK_AUTH) return; // the real API would reject the fake token
      tokenStore.clear();
      setUser(null);
    };
    window.addEventListener("auth:unauthorized", onUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", onUnauthorized);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const data = MOCK_AUTH
      ? mockLogin(email, password)
      : await apiRequest<{ token: string; user: any }>("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
        });
    tokenStore.set(data.token);
    setUser(normalize(data.user));
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    if (MOCK_AUTH) return; // pretends to succeed; no account is created
    await apiRequest("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name: name.trim(), email: email.trim().toLowerCase(), password }),
    });
  }, []);

  const logout = useCallback(async () => {
    if (!MOCK_AUTH) {
      try {
        await apiRequest("/api/auth/logout", { method: "POST" });
      } catch {
        /* endpoint may not exist yet; clear locally anyway */
      }
    }
    tokenStore.clear();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}