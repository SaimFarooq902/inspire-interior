"use client";

/**
 * Lead attribution capture — reads UTM parameters and Meta click ids from the
 * current URL (first-touch persisted in localStorage, last-touch always fresh)
 * so every lead records its campaign, ad set, creative and landing page.
 */
export function captureAttribution() {
  if (typeof window === "undefined") return {};
  const p = new URLSearchParams(window.location.search);
  const utm = {};
  for (const k of ["utm_source", "utm_campaign", "utm_medium", "utm_content", "utm_term", "fbclid"]) {
    const v = p.get(k);
    if (v) utm[k] = v;
  }
  if (utm.fbclid) utm.utm_source = utm.utm_source || "meta";

  const landingPage = window.location.pathname;
  try {
    if (Object.keys(utm).length) {
      localStorage.setItem("inspire_attribution", JSON.stringify({ utm, landingPage, at: Date.now() }));
    } else {
      const saved = JSON.parse(localStorage.getItem("inspire_attribution") || "null");
      if (saved) return { ...saved, landingPage }; // first-touch persisted, current landing page updated
    }
  } catch { }
  return { utm, landingPage };
}
