"use client";
import Link from "next/link";
import { use, useState } from "react";
import { ApiError, type TicketStatus } from "@pbs/api-client";
import { api } from "@/lib/client-api";
import { useApi, Loading, ErrorBox } from "@/components/useApi";
import { fmtDateTime } from "@/lib/format";
import { CATEGORY_TEXT, STATUS_TEXT } from "@/lib/support";

export default function AdminTicket({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: t, error, loading, reload, setData } = useApi(() => api.support.get(id), [id]);
  const [body, setBody] = useState(""); const [internal, setInternal] = useState(false); const [msg, setMsg] = useState<string | null>(null);
  if (loading) return <Loading />;
  if (error || !t) return <ErrorBox error={error ?? "Not found"} retry={reload} />;
  async function act(fn: () => Promise<unknown>) { setMsg(null); try { await fn(); } catch (e) { setMsg(e instanceof ApiError ? e.message : "Failed"); } }
  return (
    <div className="stack">
      <Link className="small" href="/admin/support">← Queue</Link>
      <h1 style={{ margin: 0, fontSize: "1.4rem" }}>#{t.number} {t.subject}</h1>
      <p className="small muted">{CATEGORY_TEXT[t.category]} · from {t.requester.name ?? "user"} · opened {fmtDateTime(t.createdAt)}
        {t.ackDueAt && <> · ack due {fmtDateTime(t.ackDueAt)}{t.acknowledgedAt ? " (done)" : ""}</>}{t.resolveDueAt && <> · resolve by {fmtDateTime(t.resolveDueAt)}</>}
        {t.listingId && <> · <Link href={`/admin/listings/${t.listingId}`}>listing</Link></>}</p>
      <div className="row">
        <label className="small">Status <select value={t.status} onChange={(e) => act(async () => { await api.admin.updateTicket(t.id, { status: e.target.value as TicketStatus }); reload(); })}>{Object.entries(STATUS_TEXT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label className="small">Priority <select value={t.priority} onChange={(e) => act(async () => { await api.admin.updateTicket(t.id, { priority: Number(e.target.value) }); reload(); })}>{[1, 2, 3].map((p) => <option key={p} value={p}>P{p}</option>)}</select></label>
      </div>
      <div className="card card-pad">{t.messages.map((m) => <div key={m.id} className={`ticket-msg${m.internal ? " internal" : m.fromStaff ? " staff" : ""}`}><div className="small muted">{m.author.name ?? "—"}{m.internal ? " · internal note" : ""} · {fmtDateTime(m.createdAt)}</div><div style={{ whiteSpace: "pre-wrap" }}>{m.body}</div></div>)}</div>
      <form className="card card-pad" onSubmit={(e) => { e.preventDefault(); act(async () => { setData(await api.support.reply(t.id, body, internal)); setBody(""); }); }}>
        <label htmlFor="r">Reply</label><textarea id="r" className="input" rows={3} value={body} onChange={(e) => setBody(e.target.value)} />
        <label className="row small"><input type="checkbox" checked={internal} onChange={(e) => setInternal(e.target.checked)} /> Internal note (the user will not see it)</label>
        <button className="btn btn-primary btn-sm" disabled={!body.trim()}>{internal ? "Add note" : "Send reply"}</button>
      </form>
      {msg && <p className="field-error" role="alert">{msg}</p>}
    </div>
  );
}
