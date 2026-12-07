"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authApi } from "@/lib/auth";
import { AuthCard, btnCls, inputCls } from "@/components/AuthCard";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2) return setError("Name must be at least 2 characters.");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email.");
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    setBusy(true);
    try {
      await authApi.register(name.trim(), email.trim().toLowerCase(), password);
      router.push("/login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthCard title="Create account">
      <form onSubmit={submit} className="space-y-3">
        <input className={inputCls} placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
        <input className={inputCls} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className={inputCls} type="password" placeholder="Password (min 8 chars)" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="text-xs text-rose-600">{error}</p>}
        <button className={btnCls} disabled={busy}>{busy ? "Creating..." : "Register"}</button>
      </form>
      <p className="mt-4 text-xs text-slate-600">
        Already have an account? <Link href="/login" className="text-indigo-600">Login</Link>
      </p>
    </AuthCard>
  );
}