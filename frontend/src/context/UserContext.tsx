"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getCurrentDemoUserId, setCurrentDemoUserId, ticketApi } from "@/lib/api";
import type { NotificationItem, Person } from "@/types/ticket";

interface UserContextValue {
  currentUser: Person;
  users: Person[];
  switchUser: (id: number) => void;
  notifications: NotificationItem[];
  unreadCount: number;
  refreshNotifications: () => Promise<void>;
  markRead: (id: number) => Promise<void>;
}

const DEFAULT_USER: Person = { id: 2, name: "Nimali Silva", role: "AGENT", active: true };

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<Person[]>([DEFAULT_USER]);
  const [userId, setUserId] = useState<number>(2);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    setUserId(getCurrentDemoUserId());
    ticketApi
      .getUsers()
      .then(setUsers)
      .catch(() => {});
  }, []);

  const refreshNotifications = useCallback(async () => {
    try {
      const list = await ticketApi.getNotifications();
      setNotifications(list);
    } catch {
      setNotifications([]);
    }
  }, []);

  useEffect(() => {
    refreshNotifications();
  }, [userId, refreshNotifications]);

  const switchUser = (id: number) => {
    setCurrentDemoUserId(id);
    setUserId(id);
  };

  const markRead = async (id: number) => {
    const updated = await ticketApi.markNotificationRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? updated : n)));
  };

  const currentUser = users.find((u) => u.id === userId) || users[0] || DEFAULT_USER;
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <UserContext.Provider
      value={{
        currentUser,
        users,
        switchUser,
        notifications,
        unreadCount,
        refreshNotifications,
        markRead,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useCurrentUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useCurrentUser must be used inside UserProvider");
  return ctx;
}

