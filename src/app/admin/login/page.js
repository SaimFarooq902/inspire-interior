"use client";
import { useState } from "react";

export default function AdminLogin() {
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const f = Object.fromEntries(new FormData(e.target));
    const r = await fetch("/api/admin/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    const result = await r.json();
    setBusy(false);
    if (r.ok) location.href = result.mustChangePassword ? "/admin/password" : "/admin";
    else setErr(result.error || "Invalid credentials");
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
