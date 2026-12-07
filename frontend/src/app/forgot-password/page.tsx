"use client";

import { useState } from "react";
import Link from "next/link";
import { authApi } from "@/lib/auth";
import { AuthCard, btnCls, inputCls } from "@/components/AuthCard";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMsg("");
    if (!email.trim()) return setError("Email is required.");
    setBusy(true);
    try {
      const r = await authApi.forgot(email.trim().toLowerCase());
      setMsg(r.message);
      if (r.resetToken) setToken(r.resetToken); // demo only: backend returns the token
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthCard title="Forgot password">
      <form onSubmit={submit} className="space-y-3">
        <input className={inputCls} type="email" placeholder="Your email" value={email} onChange={(e) => setEmail(e.target.value)} />
        {error && <p className="text-xs text-rose-600">{error}</p>}
        {msg && <p className="text-xs text-emerald-700">{msg}</p>}
        <button className={btnCls} disabled={busy}>{busy ? "Sending..." : "Send reset link"}</button>
      </form>
      {token && (
        <Link
          href={`/reset-password?token=${encodeURIComponent(token)}`}
          className="mt-3 block text-xs text-indigo-600"
        >
          Demo: continue to reset password
        </Link>
      )}
      <Link href="/login" className="mt-4 block text-xs text-indigo-600">Back to login</Link>
    </AuthCard>
  );
}