"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { setActiveDemoUserId } from "@/lib/api/client";
import { frontend3Api } from "@/lib/api/tickets";
import type { NotificationItem, UserSummary } from "@/types/helpdesk";

interface RoleContextValue {
  currentUser: UserSummary;
  demoUsers: UserSummary[];
  switchUser: (userId: string) => void;
  notifications: NotificationItem[];
  unreadCount: number;
  refreshNotifications: () => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
}

const FALLBACK_USER: UserSummary = {
  id: "user-agent-1",
  name: "Nimali Silva",
  email: "nimali@helpdeskpro.local",
  role: "Agent",
  active: true,
};

const RoleContext = createContext<RoleContextValue | null>(null);

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [demoUsers, setDemoUsers] = useState<UserSummary[]>([FALLBACK_USER]);
  const [currentUserId, setCurrentUserId] = useState<string>("user-agent-1");
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    const saved =
      typeof window !== "undefined"
        ? window.localStorage.getItem("helpdesk_demo_user_id")
        : null;
    if (saved) {
      setCurrentUserId(saved);
      setActiveDemoUserId(saved);
    }

    frontend3Api
      .getDemoUsers()
      .then((users) => {
        const activeUsers = users.filter((u) => u.active);
        if (activeUsers.length > 0) {
          setDemoUsers(activeUsers);
        }
      })
      .catch(() => {
        // Keep fallback
      });
  }, []);

  const refreshNotifications = useCallback(async () => {
    try {
      const data = await frontend3Api.getNotifications();
      setNotifications(data);
    } catch {
      setNotifications([]);
    }
  }, []);

  useEffect(() => {
    refreshNotifications();
  }, [currentUserId, refreshNotifications]);

  const switchUser = useCallback((userId: string) => {
    setActiveDemoUserId(userId);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("helpdesk_demo_user_id", userId);
    }
    setCurrentUserId(userId);
  }, []);

  const markNotificationRead = useCallback(async (id: string) => {
    const updated = await frontend3Api.markNotificationRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? updated : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    const updated = await frontend3Api.markAllNotificationsRead();
    setNotifications(updated);
  }, []);

  const currentUser =
    demoUsers.find((u) => u.id === currentUserId) ||
    demoUsers[0] ||
    FALLBACK_USER;

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <RoleContext.Provider
      value={{
        currentUser,
        demoUsers,
        switchUser,
        notifications,
        unreadCount,
        refreshNotifications,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) {
    throw new Error("useRole must be used inside RoleProvider");
  }
  return ctx;
}

