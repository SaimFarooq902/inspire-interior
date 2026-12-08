"use client";
import { useState } from "react";

export default function AdminLogin() {
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setErr("");
    const f = Object.fromEntries(new FormData(e.target));
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const r = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(f),
        signal: controller.signal,
        cache: "no-store",
      });
      const result = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(result.error || "Invalid credentials");
      location.href = result.mustChangePassword ? "/admin/password" : "/admin";
    } catch (error) {
      setErr(error.name === "AbortError"
        ? "Sign-in timed out. Check the Vercel database settings and try again."
        : error.message || "Could not reach the sign-in service. Please try again.");
    } finally {
      clearTimeout(timeout);
      setBusy(false);
    }
  };
  return (
    <div className="admin-login-page min-h-screen bg-[#17110E] flex items-center justify-center px-6">
      <form onSubmit={submit} className="admin-login-page__form glass-strong rounded-3xl p-10 w-full max-w-sm text-center">
        <span className="inline-flex w-12 h-12 rounded-full border border-gold/60 items-center justify-center font-serif text-gold text-2xl mb-5">I</span>
        <h1 className="font-serif text-2xl mb-1">Inspire Admin</h1>
        <p className="text-[10px] tracking-[.25em] uppercase text-cream/40 mb-8">Content Studio Access</p>
        <div className="space-y-3 text-left">
          <input name="username" required placeholder="Username" className="field" autoComplete="username" />
          <input name="password" required type="password" placeholder="Password" className="field" />
        </div>
        {err && <p className="text-red-400 text-sm mt-3">{err}</p>}
        <button disabled={busy} className="btn btn-gold w-full mt-6">{busy ? "Signing in…" : "Sign In"}</button>
      </form>
    </div>
  );
}
