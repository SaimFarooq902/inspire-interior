"use client";

import { useState } from "react";

export default function AdminPasswordPage() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const skip = async () => {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/password", { method: "PATCH" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not skip password change");
      location.href = "/admin";
    } catch (skipError) {
      setError(skipError.message);
      setBusy(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const response = await fetch("/api/admin/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not change password");
      location.href = "/admin";
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#17110E] text-[#F7F3EE] flex items-center justify-center px-6">
      <form onSubmit={submit} className="glass-strong rounded-3xl p-8 sm:p-10 w-full max-w-md">
        <p className="eyebrow mb-3">Account security</p>
        <h1 className="font-serif text-2xl mb-2">Change admin password</h1>
        <p className="text-sm text-cream/60 mb-6">Choose at least 12 characters with uppercase and lowercase letters, a number, and a symbol. You can skip now and change it later from the admin panel.</p>
        <div className="space-y-3">
          <input name="currentPassword" type="password" autoComplete="current-password" required placeholder="Current password" className="field" />
          <input name="newPassword" type="password" autoComplete="new-password" minLength={12} required placeholder="New password" className="field" />
          <input name="confirmPassword" type="password" autoComplete="new-password" minLength={12} required placeholder="Confirm new password" className="field" />
        </div>
        {error && <p role="alert" className="text-red-300 text-sm mt-3">{error}</p>}
        <button disabled={busy} className="btn btn-gold w-full mt-6">{busy ? "Updating…" : "Update password"}</button>
        <button type="button" onClick={skip} disabled={busy} className="w-full mt-4 text-sm text-cream/65 hover:text-gold disabled:opacity-50">{busy ? "Please wait…" : "Skip for now"}</button>
      </form>
    </main>
  );
}
