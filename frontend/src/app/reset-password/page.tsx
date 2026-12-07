"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authApi } from "@/lib/auth";
import { AuthCard, btnCls, inputCls } from "@/components/AuthCard";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get("token") || "");
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!token) return setError("Reset token is missing.");
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== confirm) return setError("Passwords do not match.");
    setBusy(true);
    try {
      await authApi.reset(token, password);
      router.push("/login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reset failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthCard title="Reset password">
      <form onSubmit={submit} className="space-y-3">
        <input className={inputCls} placeholder="Reset token" value={token} onChange={(e) => setToken(e.target.value)} />
        <input className={inputCls} type="password" placeholder="New password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <input className={inputCls} type="password" placeholder="Confirm password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        {error && <p className="text-xs text-rose-600">{error}</p>}
        <button className={btnCls} disabled={busy}>{busy ? "Saving..." : "Change password"}</button>
      </form>
      <Link href="/login" className="mt-4 block text-xs text-indigo-600">Back to login</Link>
    </AuthCard>
  );
}