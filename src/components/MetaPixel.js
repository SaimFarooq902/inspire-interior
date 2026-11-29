"use client";
import { useEffect } from "react";
import { useStore } from "./StoreProvider";

/**
 * Meta Pixel — browser side of the tracking pair. Loads the real Pixel only
 * when a Pixel ID is configured, generates a consistent event_id that is also
 * sent to /api/meta/capi for server-side deduplication, and never sends events
 * before consent.
 */
export default function MetaPixel({ pixelId }) {
  const { pixelConsent } = useStore();

  useEffect(() => {
    if (!pixelId || !pixelConsent) return;
    if (window.__fbqLoaded) return;
    window.__fbqLoaded = true;
    /* Standard Meta Pixel bootstrap */
    (function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", pixelId);
  }, [pixelId, pixelConsent]);

  return null;
}

// Shared track helper — any component can fire a deduplicated event pair.
export async function trackEvent(eventName, customData = {}, userData = {}) {
  const eventId = (crypto?.randomUUID?.() || "evt-" + Date.now() + "-" + Math.random().toString(36).slice(2));
  try {
    if (window.fbq && window.__fbqLoaded) window.fbq("track", eventName, customData, { eventID: eventId });
    await fetch("/api/meta/capi", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventName, eventId, customData, userData, consent: localStorage.getItem("inspire_pixel_consent") === "1", eventSourceUrl: location.href }),
    });
  } catch { /* tracking must never break the storefront */ }
  return eventId;
}
