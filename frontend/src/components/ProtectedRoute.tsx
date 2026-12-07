"use client";

import { useAuth } from "@/context/AuthContext";
import type { Role } from "@/types/ticket";

export function ProtectedRoute({ roles, children }: { roles?: Role[]; children: React.ReactNode }) {
  const { user } = useAuth();
  if (roles && user && !roles.includes(user.role)) {
    return (
      <div className="mx-auto max-w-xl p-10 text-center text-sm text-rose-700">
        You do not have permission to view this page.
      </div>
    );
  }
  return <>{children}</>;
}