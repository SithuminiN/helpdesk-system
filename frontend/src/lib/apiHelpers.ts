import { NextResponse } from "next/server";
import { getDb } from "@/lib/mockDb";
import type { Person } from "@/types/ticket";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function fail(message: string, status = 400) {
  return NextResponse.json({ success: false, message }, { status });
}

export function getRequestUser(req: Request): Person {
  const db = getDb();
  const id = Number(req.headers.get("x-demo-user-id"));
  return db.users.find((u) => u.id === id) || db.users[1];
}

