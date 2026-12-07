import { Bell, BookOpen, MessageSquare } from "lucide-react";
import type { Role } from "@/types/ticket";

export const PUBLIC_PATHS = ["/login", "/register"];

export interface NavItem {
  label: string;
  href: string;
  icon: typeof Bell;
  roles: Role[];
}

// Add new pages here (Dashboard, Users, Reports...) and the sidebar + guard update automatically
export const NAV_ITEMS: NavItem[] = [
  { label: "Tickets", href: "/", icon: MessageSquare, roles: ["CUSTOMER", "AGENT", "ADMIN"] },
  { label: "Reply Templates", href: "/reply-templates", icon: BookOpen, roles: ["AGENT", "ADMIN"] },
  { label: "Notifications", href: "/notifications", icon: Bell, roles: ["CUSTOMER", "AGENT", "ADMIN"] },
];

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" || pathname.startsWith("/tickets") : pathname.startsWith(href);
}

// Returns false if a route is listed in NAV_ITEMS and the role is not allowed
export function canAccess(pathname: string, role: Role) {
  const item = NAV_ITEMS.find((n) => isActive(pathname, n.href));
  return !item || item.roles.includes(role);
}