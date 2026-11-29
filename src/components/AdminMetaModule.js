"use client";
import { useState, useEffect } from "react";

/**
 * Meta Advertising Command Center — inside the Admin Command Center.
 * Honest by design: connection status reflects real credentials, campaigns
 * cannot publish without recorded owner authorization, and no statistics
 * are ever simulated.
 */

const OBJECTIVES = [
  ["awareness", "Brand awareness"], ["traffic", "Website traffic"], ["leads", "Lead generation"],
  ["whatsapp", "WhatsApp conversations"], ["messages", "Instagram DMs / Messenger"],
  ["sales", "Product sales"], ["retargeting", "Catalog retargeting"], ["video_views", "Video views"],
];
const REGIONS = [["uae", "UAE"], ["pk", "Pakistan"], ["sa", "Saudi Arabia"], ["qa", "Qatar"], ["om", "Oman"], ["bh", "Bahrain"], ["kw", "Kuwait"], ["uk", "United Kingdom"], ["intl", "International"]];
const STAGE_LABEL = { draft: "Draft", creative_review: "Creative Review", budget_approval: "Budget Approval", owner_authorized: "Owner Authorization", published: "Published", paused: "Paused", completed: "Completed" };
const PLACEMENTS = [["reels", "Instagram Reels", "9:16"], ["stories", "Instagram Stories", "9:16"], ["ig_feed", "Instagram Feed", "1:1"], ["fb_feed", "Facebook Feed", "1:1"], ["fb_stories", "Facebook Stories", "9:16"], ["fb_reels", "Facebook Reels", "9:16"], ["carousel", "Carousel", "1:1"], ["single_image", "Single Image", "1:1"], ["video", "Video", "9:16"]];
const LANGS = [["en", "English"], ["ar", "العربية (Arabic)"], ["ur", "اردو (Urdu)"]];
const INTERESTS = ["Interior design", "Home renovation", "Architecture", "Furniture", "Luxury goods", "Real estate"];

export default function MetaModule({ flash }) {
  const [tab, setTab] = useState("connection");
  const [conn, setConn] = useState(null);
  const [dash, setDash] = useState(null);
  const [report, setReport] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [scenarios, setScenarios] = useState([]);
  const [edit, setEdit] = useState(null);
  const [sel, setSel] = useState(null);
  const [creatives, setCreatives] = useState([]);

  const load = async () => {
    const [c, d, r, cmp] = await Promise.all([
      fetch("/api/meta/connection").then(x => x.json()).catch(() => null),
      fetch("/api/meta/dashboard").then(x => x.json()).catch(() => null),
      fetch("/api/admin/regional-report").then(x => x.json()).catch(() => null),
      fetch("/api/meta/campaigns").then(x => x.json()).catch(() => null),
    ]);
    setConn(c); setDash(d); setReport(r); setCampaigns(cmp?.campaigns || []); setScenarios(cmp?.scenarios || []);
  };
  useEffect(() => { load(); }, [tab]);

  const tabs = [["connection", "Connection"], ["campaigns", "Campaigns"], ["creatives", "Creative Studio"], ["scenarios", "Regional Scenarios"], ["dashboard", "Performance"], ["report", "Regional Report"]];

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-6">
        {tabs.map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`glass rounded-full px-4 py-1.5 text-[10px] tracking-[.2em] uppercase ${tab === k ? "text-gold border-gold/60" : ""}`}>{l}</button>)}
      </div>

      {tab === "connection" && <Connection conn={conn} flash={flash} reload={load} />}
      {tab === "campaigns" && <Campaigns campaigns={campaigns} scenarios={scenarios} flash={flash} reload={load} edit={edit} setEdit={setEdit} sel={sel} setSel={setSel} />}
      {tab === "creatives" && <CreativeStudio flash={flash} campaigns={campaigns} />}
      {tab === "scenarios" && <Scenarios scenarios={scenarios} flash={flash} reload={load} />}
      {tab === "dashboard" && <Dashboard dash={dash} />}
      {tab === "report" && <RegionalReport report={report} />}
    </div>
  );
}

/* ---------------- Connection ---------------- */
function Connection({ conn, flash, reload }) {
  const [form, setForm] = useState({ label: "", adAccountId: "", pageId: "", pixelId: "", appId: "", token: "", appSecret: "" });
  useEffect(() => {
    if (conn?.connection) setForm({ label: conn.connection.label, adAccountId: conn.connection.adAccountId, pageId: conn.connection.pageId, pixelId: conn.connection.pixelId, appId: conn.connection.appId, token: "", appSecret: "" });
  }, [conn]);

  if (!conn) return <p className="text-cream/50">Loading…</p>;
  const c = conn.connection;

  const save = async () => {
    const r = await fetch("/api/meta/connection", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    flash(r.ok ? "Connection details saved ✓" : "Save failed");
    reload();
  };
  const test = async () => {
    const r = await fetch("/api/meta/connection", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "test" }) });
    const j = await r.json();
    flash(j.message || (j.ok ? "Connected ✓" : "Test failed"));
    reload();
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="glass rounded-2xl p-6">
        <p className="eyebrow mb-4">Meta Business connection</p>
        <p className={`text-xs mb-4 ${c.status === "connected" ? "text-green-400/80" : "text-cream/50"}`}>
          Status: <b className="uppercase">{c.status.replace("_", " ")}</b> {c.lastSyncAt && "· last sync " + new Date(c.lastSyncAt).toLocaleString()}
        </p>
        <div className="space-y-3">
          {[["label", "Label"], ["adAccountId", "Ad Account ID (act_…)"], ["pageId", "Facebook Page ID"], ["pixelId", "Meta Pixel ID"], ["appId", "App ID"], ["token", "Access Token (stored server-side only)"], ["appSecret", "App Secret (optional)"]].map(([f, l]) => (
            <div key={f}>
              <label className="block text-[10px] tracking-[.2em] uppercase text-cream/50 mb-1">{l}</label>
              <input className="field" type={f === "token" || f === "appSecret" ? "password" : "text"} value={form[f]} onChange={e => setForm({ ...form, [f]: e.target.value })} />
            </div>
          ))}
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={save} className="btn btn-outline !py-2 !px-5 !text-[10px]">Save</button>
          <button onClick={test} className="btn btn-gold !py-2 !px-5 !text-[10px]">Test connection</button>
        </div>
      </div>
      <div className="glass rounded-2xl p-6 text-sm text-cream/65 space-y-3">
        <p className="eyebrow">Configuration required (honest status)</p>
        <p>The business owner connects <b>their own</b> Meta Business account — the platform never assumes or fabricates a connection.</p>
        <ul className="space-y-1.5 text-xs">
          <li>1 · Create a Business account: <a className="text-gold underline" href={conn.setupHelp.business} target="_blank" rel="noreferrer">business.facebook.com/settings</a></li>
          <li>2 · Ads Manager: <a className="text-gold underline" href={conn.setupHelp.adsManager} target="_blank" rel="noreferrer">adsmanager.facebook.com</a></li>
          <li>3 · Pixel &amp; Conversions API: <a className="text-gold underline" href={conn.setupHelp.eventsManager} target="_blank" rel="noreferrer">Events Manager</a></li>
          <li>4 · Generate a Marketing API token: <a className="text-gold underline" href={conn.setupHelp.marketingApiDocs} target="_blank" rel="noreferrer">Marketing API docs</a></li>
        </ul>
        {conn.live?.error && <p className="text-red-400/80 text-xs">Last live call error: {conn.live.error}</p>}
        {conn.live?.me && <p className="text-green-400/80 text-xs">Verified: {conn.live.me.name} ({conn.live.me.id})</p>}
        <p className="text-[10px] text-cream/40">Until configured, every advertising feature reports “not configured” — no simulated campaigns or statistics are ever shown.</p>
      </div>
    </div>
  );
}

/* ---------------- Campaigns ---------------- */
function Campaigns({ campaigns, scenarios, flash, reload, edit, setEdit, sel, setSel }) {
  const advance = async (id, ownerApprovedBy) => {
    const r = await fetch("/api/meta/campaigns", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "advance", id, ownerApprovedBy }) });
    const j = await r.json();
    flash(j.error || (j.ok ? "Moved to " + STAGE_LABEL[j.campaign.status] + " ✓" : "Failed"));
    reload();
  };
  const fromScenario = async (key) => {
    const r = await fetch("/api/meta/campaigns", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "fromScenario", key }) });
    flash(r.ok ? "Campaign drafted from scenario ✓" : "Failed");
    reload();
  };
  const toggle = async (id, action) => {
    const r = await fetch("/api/meta/campaigns", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, id }) });
    const j = await r.json(); flash(j.error || (action === "pause" ? "Paused ✓" : "Resumed ✓")); reload();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 flex-wrap">
        <button onClick={() => setEdit({ __new: true, status: "draft", minAge: 25, maxAge: 65 })} className="btn btn-gold !py-2 !px-5 !text-[10px]">+ New Campaign</button>
        {scenarios.length > 0 && <span className="text-[10px] uppercase tracking-[.2em] text-cream/40">Quick start from scenario:</span>}
        {scenarios.map(s => <button key={s.key} onClick={() => fromScenario(s.key)} className="glass rounded-full px-3 py-1.5 text-[10px] hover:text-gold">{s.title}</button>)}
      </div>

      <div className="glass rounded-2xl overflow-x-auto">
        <table className="w-full text-sm min-w-[900px]">
          <thead><tr className="text-left text-[10px] tracking-[.2em] uppercase text-cream/40 border-b border-white/10">
            {["Campaign", "Objective", "Region / Cities", "Budget", "Status", "Actions"].map(h => <th key={h} className="px-4 py-3">{h}</th>)}
          </tr></thead>
          <tbody>
            {campaigns.map(c => (
              <tr key={c.id} className="border-b border-white/5 hover:bg-white/5">
                <td className="px-4 py-2.5"><button onClick={() => setEdit({ ...c })} className="text-gold hover:underline">{c.name}</button>{c.metaId && <span className="block text-[10px] text-cream/40">meta id: {c.metaId}</span>}</td>
                <td className="px-4 py-2.5 text-xs">{c.objective}</td>
                <td className="px-4 py-2.5 text-xs">{c.regionCode}{safeParse(c.cities).length > 0 && " · " + safeParse(c.cities).join(", ")}</td>
                <td className="px-4 py-2.5 text-xs">{c.dailyBudget > 0 && "AED " + c.dailyBudget + "/day "}{c.lifetimeBudget > 0 && "AED " + c.lifetimeBudget + " total"}</td>
                <td className="px-4 py-2.5"><StageBadge status={c.status} /></td>
                <td className="px-4 py-2.5 text-right whitespace-nowrap">
                  {["draft", "creative_review", "budget_approval"].includes(c.status) && <button onClick={() => advance(c.id)} className="text-gold hover:underline text-xs mr-3">Advance →</button>}
                  {c.status === "owner_authorized" && <button onClick={() => { const n = prompt("Type the owner authorizing this spend:"); if (n) advance(c.id, n); }} className="text-green-400/80 hover:underline text-xs mr-3">Record owner authorization &amp; publish</button>}
                  {c.status === "published" && <button onClick={() => toggle(c.id, "pause")} className="text-red-400/70 hover:underline text-xs mr-3">Pause</button>}
                  {c.status === "paused" && <button onClick={() => toggle(c.id, "resume")} className="text-green-400/80 hover:underline text-xs mr-3">Resume</button>}
                </td>
              </tr>
            ))}
            {campaigns.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-cream/50 text-center">No campaigns yet — start from a scenario template or create one.</td></tr>}
          </tbody>
        </table>
      </div>
      {edit && <CampaignEditor edit={edit} setEdit={setEdit} flash={flash} reload={reload} />}
    </div>
  );
}

function StageBadge({ status }) {
  const color = { published: "text-green-400/80", paused: "text-yellow-400/80", draft: "text-cream/50", completed: "text-cream/50", owner_authorized: "text-champagne" }[status] || "text-gold";
  return <span className={`text-[10px] uppercase tracking-widest ${color}`}>{STAGE_LABEL[status] || status}</span>;
}

function CampaignEditor({ edit, setEdit, flash, reload }) {
  const [form, setForm] = useState({ ...edit });
  const isNew = !!edit.__new;

  const save = async () => {
    const r = await fetch("/api/meta/campaigns", { method: isNew ? "POST" : "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const j = await r.json();
    flash(j.error ? "Failed: " + j.error : "Saved ✓");
    if (r.ok) { setEdit(null); reload(); }
  };

  const f = (k, label, type = "text", hint) => (
    <div key={k}>
      <label className="block text-[10px] tracking-[.2em] uppercase text-cream/50 mb-1">{label}</label>
      <input className="field" type={type} value={form[k] ?? ""} onChange={e => setForm({ ...form, [k]: e.target.value })} />
      {hint && <p className="text-[10px] text-cream/40 mt-1">{hint}</p>}
    </div>
  );
  const many = (k, label, options) => (
    <div key={k}>
      <label className="block text-[10px] tracking-[.2em] uppercase text-cream/50 mb-1">{label}</label>
      <div className="flex flex-wrap gap-1.5">
        {options.map(o => {
          const list = safeParse(form[k]);
          const on = list.includes(o);
          return <button type="button" key={o} onClick={() => setForm({ ...form, [k]: JSON.stringify(on ? list.filter(x => x !== o) : [...list, o]) })} className={`glass rounded-full px-3 py-1 text-[10px] ${on ? "text-gold border-gold/60" : ""}`}>{o}</button>;
        })}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[80] flex justify-end" onClick={() => setEdit(null)}>
      <div className="absolute inset-0 bg-black/60" />
      <div className="relative h-full w-full max-w-xl bg-[#241912] border-l border-white/15 overflow-y-auto p-8" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="font-serif text-2xl">{isNew ? "New" : "Edit"} campaign</h2>
          <button onClick={() => setEdit(null)} className="text-xl hover:text-gold">×</button>
        </div>
        <div className="space-y-4">
          {f("name", "Campaign name")}
          <div>
            <label className="block text-[10px] tracking-[.2em] uppercase text-cream/50 mb-1">Objective</label>
            <select className="field" value={form.objective || "leads"} onChange={e => setForm({ ...form, objective: e.target.value })}>
              {OBJECTIVES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[10px] tracking-[.2em] uppercase text-cream/50 mb-1">Region</label>
            <select className="field" value={form.regionCode || "uae"} onChange={e => setForm({ ...form, regionCode: e.target.value })}>
              {REGIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          {many("cities", "Targeted cities", ["Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Ras Al Khaimah", "Fujairah", "Umm Al Quwain", "Lahore", "Karachi", "Islamabad", "Faisalabad", "Multan", "Rawalpindi"])}
          {many("excludedLocations", "Excluded locations", ["Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Lahore", "Karachi"])}
          {f("radiusKm", "Radius targeting (km, 0 = off)", "number", "Applied where supported by Meta")}
          <div className="grid grid-cols-2 gap-3">
            {f("minAge", "Min age", "number")}
            {f("maxAge", "Max age", "number")}
          </div>
          {many("languages", "Languages", LANGS.map(l => l[0]))}
          {many("interests", "Interests", INTERESTS)}
          {f("customAudiences", "Custom audiences (comma-separated names)", "text", "Website visitors, engaged IG users, lookalikes — availability depends on account eligibility")}
          <div className="grid grid-cols-2 gap-3">
            {f("dailyBudget", "Daily budget (AED)", "number")}
            {f("lifetimeBudget", "Lifetime budget (AED)", "number")}
          </div>
          <div className="grid grid-cols-2 gap-3">
            {f("startsAt", "Start date", "date")}
            {f("endsAt", "End date", "date")}
          </div>
          {f("notes", "Internal notes")}
          <p className="text-[10px] text-cream/40">The system never spends money without explicit owner authorization recorded in the workflow.</p>
        </div>
        <div className="flex gap-3 mt-8">
          <button onClick={save} className="btn btn-gold flex-1">Save</button>
          <button onClick={() => setEdit(null)} className="btn btn-outline">Cancel</button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Creative Studio ---------------- */
function CreativeStudio({ flash, campaigns }) {
  const [rows, setRows] = useState([]);
  const [edit, setEdit] = useState(null);
  const load = async () => setRows((await (await fetch("/api/meta/creatives")).json()).creatives || []);
  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      <button onClick={() => setEdit({ __new: true, placement: "ig_feed", format: "1:1", language: "en", ctaLabel: "Learn More", destination: "/uae", variant: "A" })} className="btn btn-gold !py-2 !px-5 !text-[10px]">+ New Creative</button>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {rows.map(c => (
          <div key={c.id} className="glass rounded-2xl p-4">
            <div className={`rounded-xl overflow-hidden mb-3 bg-black/30 ${c.format === "9:16" ? "aspect-[9/16] max-w-[180px] mx-auto" : "aspect-square"}`}>
              {c.image ? <img src={c.image} alt={c.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-cream/30 text-xs">{c.format} preview</div>}
            </div>
            <p className="font-serif">{c.name}</p>
            <p className="text-[10px] uppercase tracking-widest text-cream/40">{c.placement} · {c.format} · {c.language} · variant {c.variant}</p>
            <p className="text-xs mt-1 text-cream/60">{c.headline}</p>
            <p className="text-[10px] text-gold mt-1">{c.ctaLabel} → {c.destination}</p>
            <div className="flex gap-3 mt-3 text-xs">
              <button onClick={() => setEdit({ ...c })} className="text-gold hover:underline">Edit</button>
              <button onClick={async () => { await fetch("/api/meta/creatives", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: c.id, approved: !c.approved }) }); load(); flash(c.approved ? "Marked unreviewed" : "Creative approved ✓"); }} className={c.approved ? "text-green-400/80 hover:underline" : "text-cream/60 hover:text-gold"}>{c.approved ? "Approved ✓" : "Approve"}</button>
              <button onClick={async () => { await fetch("/api/meta/creatives?id=" + c.id, { method: "DELETE" }); load(); }} className="text-red-400/70 hover:text-red-400 ml-auto">Delete</button>
            </div>
          </div>
        ))}
        {rows.length === 0 && <p className="text-cream/50 text-sm">No creatives yet. Upload product photography, workshop footage, before/after transformations, interior design videos, customer-approved project footage or promotional graphics.</p>}
      </div>
      {edit && <CreativeEditor edit={edit} setEdit={setEdit} campaigns={campaigns} flash={flash} reload={load} />}
    </div>
  );
}

function CreativeEditor({ edit, setEdit, campaigns, flash, reload }) {
  const [form, setForm] = useState({ ...edit });
  const isNew = !!edit.__new;
  const save = async () => {
    const r = await fetch("/api/meta/creatives", { method: isNew ? "POST" : "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    flash(r.ok ? "Saved ✓" : "Save failed"); if (r.ok) { setEdit(null); reload(); }
  };
  const f = (k, label, type = "text") => (
    <div key={k}>
      <label className="block text-[10px] tracking-[.2em] uppercase text-cream/50 mb-1">{label}</label>
      <input className="field" type={type} value={form[k] ?? ""} onChange={e => setForm({ ...form, [k]: e.target.value })} />
    </div>
  );
  return (
    <div className="fixed inset-0 z-[80] flex justify-end" onClick={() => setEdit(null)}>
      <div className="absolute inset-0 bg-black/60" />
      <div className="relative h-full w-full max-w-lg bg-[#241912] border-l border-white/15 overflow-y-auto p-8" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="font-serif text-2xl">{isNew ? "New" : "Edit"} creative</h2>
          <button onClick={() => setEdit(null)} className="text-xl hover:text-gold">×</button>
        </div>
        <div className="space-y-4">
          {f("name", "Creative name")}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] tracking-[.2em] uppercase text-cream/50 mb-1">Placement</label>
              <select className="field" value={form.placement || "ig_feed"} onChange={e => setForm({ ...form, placement: e.target.value, format: PLACEMENTS.find(p => p[0] === e.target.value)?.[2] || form.format })}>
                {PLACEMENTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] tracking-[.2em] uppercase text-cream/50 mb-1">Format</label>
              <select className="field" value={form.format || "1:1"} onChange={e => setForm({ ...form, format: e.target.value })}>
                {["1:1", "9:16", "4:5"].map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[10px] tracking-[.2em] uppercase text-cream/50 mb-1">Language variant</label>
            <select className="field" value={form.language || "en"} onChange={e => setForm({ ...form, language: e.target.value })}>
              {LANGS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <p className="text-[10px] text-cream/40 mt-1">Create separate en / ar / ur variants. Technical specifications are never auto-translated — each variant is reviewed.</p>
          </div>
          {f("variant", "Test variant (A / B / C)")}
          {f("headline", "Headline")}
          {f("description", "Description")}
          {f("ctaLabel", "CTA label")}
          {f("destination", "Landing page destination", "text")}
          {f("image", "Image URL")}
          {f("video", "Video URL")}
          <div>
            <label className="block text-[10px] tracking-[.2em] uppercase text-cream/50 mb-1">Attach to campaign</label>
            <select className="field" value={form.campaignId || ""} onChange={e => setForm({ ...form, campaignId: e.target.value ? Number(e.target.value) : null })}>
              <option value="">— none —</option>
              {campaigns.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>
        <div className="flex gap-3 mt-8">
          <button onClick={save} className="btn btn-gold flex-1">Save</button>
          <button onClick={() => setEdit(null)} className="btn btn-outline">Cancel</button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Scenarios ---------------- */
function Scenarios({ scenarios, flash, reload }) {
  const launch = async (key) => {
    const r = await fetch("/api/meta/campaigns", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "fromScenario", key }) });
    flash(r.ok ? "Campaign drafted — configure budget & creatives, then follow the approval workflow ✓" : "Failed"); reload();
  };
  return (
    <div className="grid md:grid-cols-2 gap-4">
      {scenarios.map(s => {
        const pb = safeParse(s.playbook);
        return (
          <div key={s.key} className="glass rounded-2xl p-6">
            <p className="eyebrow mb-2">Scenario · {s.regionCode.toUpperCase()}</p>
            <p className="font-serif text-lg mb-2">{s.title}</p>
            <p className="text-xs text-cream/60 mb-3">Objective: {s.objective} · CTA: {s.ctaLabel || "—"} · Destination: {s.destination || "—"}</p>
            <ul className="text-xs text-cream/55 list-disc list-inside space-y-1 mb-4">
              {(pb.creative || pb.sequence || []).map((c, i) => <li key={i}>{c}</li>)}
              {pb.audience && <li>Audience: {pb.audience}</li>}
            </ul>
            {pb.note && <p className="text-[10px] text-cream/40 mb-3">{pb.note}</p>}
            <button onClick={() => launch(s.key)} className="btn btn-gold !py-2 !px-5 !text-[10px]">Create campaign draft</button>
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- Performance dashboard ---------------- */
function Dashboard({ dash }) {
  if (!dash) return <p className="text-cream/50">Loading…</p>;
  const m = dash.meta;
  const w = dash.website;
  const cards = [
    ["Leads (website)", w?.leads], ["Qualified leads", w?.qualifiedLeads],
    ["WhatsApp inquiries", w?.whatsappInquiries], ["Purchases (paid)", w?.purchases],
    ["Revenue attributed", w?.revenue != null ? "AED " + w.revenue.toLocaleString() : null],
    ["Meta spend", m && !m.error ? "AED " + Number(m.spend).toLocaleString() : null],
    ["Impressions", m && !m.error ? m.impressions.toLocaleString() : null],
    ["Reach", m && !m.error ? m.reach.toLocaleString() : null],
    ["Link clicks", m && !m.error ? m.clicks.toLocaleString() : null],
    ["Cost per qualified lead", w?.costPerQualifiedLead != null ? "AED " + w.costPerQualifiedLead : null],
    ["ROAS", dash.roas != null ? dash.roas + "×" : null],
  ];
  return (
    <div className="space-y-6">
      <div className={`glass rounded-2xl p-5 text-xs ${dash.status.metaConnected ? "text-green-400/80" : "text-cream/55"}`}>
        {dash.status.metaConnected
          ? "Live data from the connected Meta ad account (last 30 days). Website metrics come from this platform's own database."
          : "Meta ad account not connected — advertising metrics show as configuration-required instead of simulated numbers. Connect the owner's account in Meta Marketing → Connection."}
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(([l, v]) => (
          <div key={l} className="glass rounded-2xl p-5">
            <p className="text-[10px] tracking-[.2em] uppercase text-cream/45 mb-2">{l}</p>
            <p className="font-serif text-xl text-[#E8C995]">{v ?? "—"}</p>
          </div>
        ))}
      </div>
      {m?.error && <p className="text-red-400/80 text-xs">Meta API error: {m.error}</p>}
      <div className="glass rounded-2xl p-5 text-xs text-cream/60">
        <p className="eyebrow mb-3">Leads by source (real records)</p>
        {Object.entries(w?.leadsBySource || {}).map(([k, v]) => (
          <p key={k} className="flex justify-between border-b border-white/5 py-1.5"><span>{k}</span><span>{v}</span></p>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Regional report ---------------- */
function RegionalReport({ report }) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [data, setData] = useState(null);
  const load = async (f, t) => setData((await (await fetch(`/api/admin/regional-report?${f ? "from=" + f + "&" : ""}${t ? "to=" + t : ""}`)).json()));
  useEffect(() => { load(); }, []);

  if (!data) return <p className="text-cream/50">Loading…</p>;
  const csvHref = `/api/admin/regional-report?format=csv${from ? "&from=" + from : ""}${to ? "&to=" + to : ""}`;
  return (
    <div className="space-y-6">
      <div className="flex gap-3 items-end flex-wrap">
        <div><label className="block text-[10px] uppercase tracking-[.2em] text-cream/50 mb-1">From</label><input type="date" className="field !w-40" value={from} onChange={e => { setFrom(e.target.value); load(e.target.value, to); }} /></div>
        <div><label className="block text-[10px] uppercase tracking-[.2em] text-cream/50 mb-1">To</label><input type="date" className="field !w-40" value={to} onChange={e => { setTo(e.target.value); load(from, e.target.value); }} /></div>
        <a href={csvHref} className="btn btn-outline !py-2 !px-5 !text-[10px]">Export CSV</a>
      </div>
      <div className="glass rounded-2xl overflow-x-auto">
        <table className="w-full text-sm min-w-[860px]">
          <thead><tr className="text-left text-[10px] tracking-[.2em] uppercase text-cream/40 border-b border-white/10">
            {["Region", "Orders", "Revenue", "Leads", "Won", "Conv. %", "Shipping", "Ad spend (accrued)", "Margin (no COGS)"].map(h => <th key={h} className="px-4 py-3">{h}</th>)}
          </tr></thead>
          <tbody>
            {data.report.filter(r => r.orders || r.leads).map(r => (
              <tr key={r.region} className="border-b border-white/5 hover:bg-white/5">
                <td className="px-4 py-2.5 uppercase text-gold text-xs">{r.region}</td>
                <td className="px-4 py-2.5">{r.orders}</td>
                <td className="px-4 py-2.5">AED {r.revenue.toLocaleString()}</td>
                <td className="px-4 py-2.5">{r.leads}</td>
                <td className="px-4 py-2.5">{r.wonLeads}</td>
                <td className="px-4 py-2.5">{r.conversionRate ?? "—"}%</td>
                <td className="px-4 py-2.5">AED {r.shippingCost.toLocaleString()}</td>
                <td className="px-4 py-2.5">AED {r.adSpendAccrued.toLocaleString()}</td>
                <td className="px-4 py-2.5">{r.profitability != null ? "AED " + r.profitability.toLocaleString() : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-[10px] text-cream/40">Margin excludes cost of goods until cost data is configured. Ad spend is the configured daily budget accrual for published campaigns — actual spend comes from Meta insights once connected.</p>
      <div className="glass rounded-2xl p-5 text-xs text-cream/60 max-w-md">
        <p className="eyebrow mb-3">Quotations pipeline</p>
        <p>Total: {data.quotations.total} · New: {data.quotations.newQ} · Converted: {data.quotations.converted}</p>
        <p className="text-gold">Open pipeline value: AED {data.quotations.pipelineValue.toLocaleString()}</p>
      </div>
    </div>
  );
}

function safeParse(s) { try { return JSON.parse(s || "[]"); } catch { return []; } }
