"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authApi, saveSession } from "@/lib/auth";
import { AuthCard, btnCls, inputCls } from "@/components/AuthCard";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) return setError("Email and password are required.");
    setBusy(true);
    try {
      const { token, user } = await authApi.login(email.trim().toLowerCase(), password);
      saveSession(token, user);
      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthCard title="Login">
      <form onSubmit={submit} className="space-y-3">
        <input className={inputCls} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className={inputCls} type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="text-xs text-rose-600">{error}</p>}
        <button className={btnCls} disabled={busy}>{busy ? "Signing in..." : "Login"}</button>
      </form>
      <div className="mt-4 flex justify-between text-xs text-indigo-600">
        <Link href="/forgot-password">Forgot password?</Link>
        <Link href="/register">Create account</Link>
      </div>
    </AuthCard>
  );
}