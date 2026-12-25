"use client";
import { useState } from "react";
import { ApiError, type Channel } from "@pbs/api-client";
import { api } from "@/lib/client-api";
import { useApi, Loading, ErrorBox } from "@/components/useApi";
import { fmtDateTime } from "@/lib/format";

const TYPES = ["NEW_ENQUIRY", "VISIT_REQUESTED", "VISIT_UPDATED", "LISTING_APPROVE", "LISTING_REQUEST_CHANGES", "LISTING_REJECT", "LISTING_EXPIRED", "LISTING_TAKEN_DOWN", "VERIFICATION_UPDATED", "SAVED_SEARCH_MATCH", "TICKET_REPLY"];
const STATUS_HELP: Record<string, string> = { SENT: "accepted by the provider", SIMULATED: "development only, nothing sent", NOT_CONFIGURED: "no provider credentials", SKIPPED: "no address or approved template", FAILED: "provider refused", PENDING: "queued" };

export default function AdminNotifications() {
  const tpl = useApi(() => api.admin.templates());
  const del = useApi(() => api.admin.deliveries());
  const [form, setForm] = useState<{ type: string; channel: Channel; subject: string; body: string; providerTemplateId: string; isActive: boolean }>({ type: "NEW_ENQUIRY", channel: "EMAIL", subject: "", body: "", providerTemplateId: "", isActive: true });
  const [msg, setMsg] = useState<string | null>(null);
  function edit(type: string, channel: Channel) {
    const t = tpl.data?.items.find((x) => x.type === type && x.channel === channel);
    setForm({ type, channel, subject: t?.subject ?? "", body: t?.body ?? "", providerTemplateId: t?.providerTemplateId ?? "", isActive: t?.isActive ?? true });
  }
  return (
    <div className="stack">
      <h1 style={{ margin: 0 }}>Notifications</h1>
      {tpl.data && <div className="alert alert-info small">Providers: {Object.entries(tpl.data.providers).map(([c, p]) => `${c.toLowerCase()} = ${p}`).join(" · ")}. “dev” means messages are simulated; “none” means the channel is off.</div>}
      <section className="card card-pad">
        <h2 style={{ marginTop: 0, fontSize: "1.15rem" }}>Templates</h2>
        <p className="small muted">Without a template, the in-app title and text are used. SMS needs the DLT template id; WhatsApp needs the approved template name. Variables: {"{{name}} {{title}} {{body}} {{link}}"}.</p>
        <div className="row" style={{ flexWrap: "wrap" }}>
          <select aria-label="Notification type" value={form.type} onChange={(e) => edit(e.target.value, form.channel)}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
          <select aria-label="Channel" value={form.channel} onChange={(e) => edit(form.type, e.target.value as Channel)}>{["EMAIL", "SMS", "WHATSAPP", "PUSH"].map((c) => <option key={c}>{c}</option>)}</select>
        </div>
        {form.channel === "EMAIL" && <div className="field"><label htmlFor="ts">Subject</label><input id="ts" className="input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></div>}
        <div className="field"><label htmlFor="tb">Text</label><textarea id="tb" className="input" rows={3} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} /></div>
        {(form.channel === "SMS" || form.channel === "WHATSAPP") && <div className="field"><label htmlFor="tp">{form.channel === "SMS" ? "DLT template id" : "WhatsApp template name"}</label><input id="tp" className="input" value={form.providerTemplateId} onChange={(e) => setForm({ ...form, providerTemplateId: e.target.value })} /></div>}
        <label className="row small"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Active</label>
        <button className="btn btn-primary btn-sm" disabled={form.body.trim().length < 3} onClick={async () => {
          setMsg(null);
          try { await api.admin.setTemplate({ ...form, subject: form.subject || null, providerTemplateId: form.providerTemplateId || null }); setMsg("Template saved."); tpl.reload(); }
          catch (e) { setMsg(e instanceof ApiError ? e.message : "Could not save"); }
        }}>Save template</button>
        {msg && <p className="small" role="status">{msg}</p>}
        {tpl.data && tpl.data.items.length > 0 && <p className="small">Saved: {tpl.data.items.map((t) => <button key={t.id} className="btn btn-ghost btn-sm" onClick={() => edit(t.type, t.channel)}>{t.type} / {t.channel}{t.isActive ? "" : " (off)"}</button>)}</p>}
      </section>
      <section className="card card-pad">
        <h2 style={{ marginTop: 0, fontSize: "1.15rem" }}>Recent deliveries</h2>
        {del.loading ? <Loading /> : del.error ? <ErrorBox error={del.error} retry={del.reload} /> : <>
          <p className="small">Last 7 days: {del.data!.last7d.map((s) => `${s.channel} ${s.status.toLowerCase()} ${s.count}`).join(" · ") || "none"}</p>
          <div className="table-wrap"><table className="table small"><thead><tr><th>When</th><th>Channel</th><th>Type</th><th>Status</th><th>Detail</th></tr></thead>
            <tbody>{del.data!.items.map((d) => <tr key={d.id}><td>{fmtDateTime(d.createdAt)}</td><td>{d.channel}</td><td>{d.type}</td><td title={STATUS_HELP[d.status]}>{d.status}</td><td>{d.lastError ?? STATUS_HELP[d.status]}</td></tr>)}</tbody></table></div>
        </>}
      </section>
    </div>
  );
}
