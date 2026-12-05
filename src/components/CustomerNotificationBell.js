"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

export default function CustomerNotificationBell() {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState({ notifications: [], unreadCount: 0, authenticated: false });
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/customer-notifications", { cache: "no-store" });
      if (!response.ok) throw new Error("Could not load notifications");
      setData(await response.json());
      setError("");
    } catch (loadError) {
      setError(loadError.message);
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, 12000);
    return () => clearInterval(timer);
  }, [load]);

  const markRead = async (id) => {
    const response = await fetch("/api/customer-notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(id ? { id } : { action: "read_all" }),
    });
    if (response.ok) await load();
  };

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={`Notifications${data.unreadCount ? `, ${data.unreadCount} unread` : ""}`}
        aria-expanded={open}
        onClick={() => setOpen(value => !value)}
        className="relative p-2 text-cream/90 transition-colors hover:text-gold"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
          <path d="M10 21h4" />
        </svg>
        {data.unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[9px] font-bold text-espresso">
            {data.unreadCount > 9 ? "9+" : data.unreadCount}
          </span>
        )}
      </button>
      {open && (
        <section className="absolute right-0 top-full z-[70] mt-3 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[#C5A059]/30 bg-[#21150F] p-4 shadow-2xl" aria-label="Customer notifications">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="font-serif text-lg text-cream">Notifications</h2>
            {data.authenticated && data.unreadCount > 0 && (
              <button onClick={() => markRead()} className="text-xs text-gold hover:underline">Mark all read</button>
            )}
          </div>
          {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
          {!data.authenticated ? (
            <p className="text-sm text-cream/60">Sign in to receive order and payment updates. <Link href="/account" className="text-gold underline">Sign in</Link></p>
          ) : data.notifications.length ? (
            <div className="max-h-[60vh] space-y-2 overflow-y-auto">
              {data.notifications.map(notification => (
                <article key={notification.id} className={`rounded-xl p-3 ${notification.readAt ? "bg-white/[.03]" : "bg-gold/10"}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{notification.title}</p>
                      <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-cream/65">{notification.message}</p>
                      <p className="mt-2 text-[10px] text-cream/40">{new Date(notification.createdAt).toLocaleString()}</p>
                      {notification.orderId && <Link href="/account" onClick={() => setOpen(false)} className="mt-2 inline-block text-xs text-gold underline">View my orders</Link>}
                    </div>
                    {!notification.readAt && (
                      <button onClick={() => markRead(notification.id)} className="shrink-0 text-[10px] text-gold">Read</button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="text-sm text-cream/55">No notifications yet. Order and payment updates will appear here.</p>
          )}
        </section>
      )}
    </div>
  );
}
