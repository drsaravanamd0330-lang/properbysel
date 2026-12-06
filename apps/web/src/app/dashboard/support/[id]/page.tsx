"use client";
import Link from "next/link";
import { use, useState } from "react";
import { ApiError } from "@pbs/api-client";
import { api } from "@/lib/client-api";
import { useApi, Loading, ErrorBox } from "@/components/useApi";
import { fmtDate } from "@/lib/format";
import { CATEGORY_TEXT, STATUS_TEXT } from "@/lib/support";

export default function TicketView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: t, error, loading, reload, setData } = useApi(() => api.support.get(id), [id]);
  const [body, setBody] = useState(""); const [err, setErr] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  if (loading) return <Loading />;
  if (error || !t) return <ErrorBox error={error ?? "Not found"} retry={reload} />;
  async function send(e: React.FormEvent) {
    e.preventDefault(); setErr(null); setBusy(true);
    try { setData(await api.support.reply(id, body)); setBody(""); } catch (x) { setErr(x instanceof ApiError ? x.message : "Could not send"); } finally { setBusy(false); }
  }
  return (
    <div className="stack">
      <Link href="/dashboard/support" className="small">← All requests</Link>
      <h1 style={{ margin: 0, fontSize: "1.4rem" }}>#{t.number} {t.subject}</h1>
      <p className="small muted">{CATEGORY_TEXT[t.category]} · <b>{STATUS_TEXT[t.status]}</b> · opened {fmtDate(t.createdAt)}{t.resolveDueAt && !t.resolvedAt && <> · target resolution by {fmtDate(t.resolveDueAt)}</>}</p>
      <div className="card card-pad">
        {t.messages.map((m) => <div key={m.id} className={`ticket-msg${m.fromStaff ? " staff" : ""}`}><div className="small muted">{m.fromStaff ? "ProperBySel support" : "You"} · {fmtDate(m.createdAt)}</div><div style={{ whiteSpace: "pre-wrap" }}>{m.body}</div></div>)}
      </div>
      {t.status !== "CLOSED" ? (
        <form className="card card-pad" onSubmit={send}>
          <label htmlFor="reply">Add a reply</label><textarea id="reply" className="input" rows={3} value={body} onChange={(e) => setBody(e.target.value)} maxLength={4000} />
          {err && <p className="field-error" role="alert">{err}</p>}
          <button className="btn btn-primary btn-sm" disabled={busy || !body.trim()} style={{ marginTop: 8 }}>{busy ? "Sending…" : "Send"}</button>
        </form>
      ) : <div className="alert alert-info small">This request is closed. <Link href="/dashboard/support">Open a new one</Link> if you still need help.</div>}
    </div>
  );
}
