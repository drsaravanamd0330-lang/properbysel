"use client";
import { use, useState } from "react";
import Link from "next/link";
import { ApiError, type RequestableCheck, type VerificationRequestStatus } from "@pbs/api-client";
import { api } from "@/lib/client-api";
import { useApi, Loading, ErrorBox } from "@/components/useApi";
import { fmtDate } from "@/lib/format";

const CHECKS: { kind: RequestableCheck; name: string; about: string; ask: string }[] = [
  { kind: "PROPERTY_VISITED", name: "Property visit", about: "Our staff visit and confirm that the property exists and matches your listing. Your address stays private.", ask: "When can we visit, and who should we call?" },
  { kind: "DOCUMENTS_REVIEWED", name: "Document review", about: "Our staff look at the papers you upload, for example a patta, tax receipt or approval letter. This does not confirm legal title.", ask: "Anything we should know about these papers?" },
];
const STATUS: Record<VerificationRequestStatus, string> = { PENDING: "Waiting for our staff", NEEDS_INFO: "We need more information", APPROVED: "Done", DECLINED: "Not completed", CANCELLED: "Cancelled" };

export default function ListingVerification({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, error, loading, reload } = useApi(() => api.listings.verification(id), [id]);
  const [text, setText] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  async function run(fn: () => Promise<unknown>, ok: string) {
    setBusy(true); setMsg(null);
    try { await fn(); setText({}); setMsg({ ok: true, text: ok }); await reload(); }
    catch (e) { setMsg({ ok: false, text: e instanceof ApiError ? e.message : "Something went wrong. Try again." }); } finally { setBusy(false); }
  }
  async function upload(files: FileList | null) {
    const f = files?.[0]; if (!f) return;
    const fd = new FormData(); fd.append("label", f.name); fd.append("file", f);
    await run(() => api.listings.uploadDocument(id, fd), `${f.name} uploaded privately.`);
  }
  if (!data) return loading ? <Loading /> : <ErrorBox error={error ?? "Could not load"} retry={reload} />;
  const open = ["PENDING_REVIEW", "PUBLISHED", "PAUSED"].includes(data.status);
  return (
    <div className="stack" style={{ maxWidth: 680 }}>
      <Link href="/dashboard" className="small">← My listings</Link>
      <h1 style={{ margin: 0 }}>Checks by ProperBySel</h1>
      <p className="muted" style={{ margin: 0 }}>{data.title}. A completed check shows on your listing. If you later change the address or property type, the check is removed because it was for the earlier details.</p>
      {msg && <div className={`alert ${msg.ok ? "alert-info" : "alert-error"}`} role={msg.ok ? "status" : "alert"}>{msg.text}</div>}
      {!open && <div className="alert alert-warn">You can ask for checks once the listing is submitted or live.</div>}
      {CHECKS.map((c) => {
        const done = data.checks.find((x) => x.kind === c.kind);
        const last = data.requests.find((x) => x.kind === c.kind);
        const active = !done && last && (last.status === "PENDING" || last.status === "NEEDS_INFO") ? last : null;
        const docs = c.kind === "DOCUMENTS_REVIEWED";
        return (
          <section key={c.kind} className="card card-pad stack" data-testid={c.kind}>
            <div className="row"><h2 style={{ margin: 0, fontSize: "1.15rem" }}>{c.name}</h2><div className="spacer" />{done ? <span className="badge badge-ok">✓ Done {fmtDate(done.createdAt)}</span> : last && last.status !== "APPROVED" && <span className="badge">{STATUS[last.status]}</span>}</div>
            <p className="small muted" style={{ margin: 0 }}>{c.about}</p>
            {last?.staffNote && !done && <div className="alert alert-warn small"><b>Note from our staff:</b> {last.staffNote}</div>}
            {docs && !done && <div><b className="small">Private documents</b>
              {data.documents.length ? <ul className="small">{data.documents.map((d) => <li key={d.id}>{d.label} · {fmtDate(d.createdAt)}</li>)}</ul> : <p className="small muted">None uploaded yet.</p>}
              <input type="file" accept="application/pdf,image/jpeg,image/png" disabled={busy} onChange={(e) => { const el = e.target; upload(el.files).finally(() => { el.value = ""; }); }} aria-label="Upload a private document" />
              <p className="hint">Only you and our moderators can open these. Do not upload Aadhaar.</p></div>}
            {!done && open && (!active || active.status === "NEEDS_INFO") && <div className="field"><label htmlFor={`m-${c.kind}`}>{active ? "Your reply" : c.ask}</label>
              <textarea id={`m-${c.kind}`} rows={2} maxLength={500} value={text[c.kind] ?? ""} onChange={(e) => setText({ ...text, [c.kind]: e.target.value })} /></div>}
            {!done && <div className="row">
              {!active && open && <button className="btn btn-primary btn-sm" disabled={busy || (docs && !data.documents.length)} onClick={() => run(() => api.listings.requestCheck(id, c.kind, text[c.kind]?.trim() || undefined), "Request sent. We will notify you.")}>{last?.status === "DECLINED" ? "Ask again" : "Ask for this check"}</button>}
              {active?.status === "NEEDS_INFO" && <button className="btn btn-primary btn-sm" disabled={busy || (text[c.kind] ?? "").trim().length < 5} onClick={() => run(() => api.listings.replyToCheck(active.id, text[c.kind]!.trim()), "Reply sent.")}>Send reply</button>}
              {active && <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => run(() => api.listings.cancelCheck(active.id), "Request cancelled.")}>Cancel request</button>}
            </div>}
          </section>
        );
      })}
    </div>
  );
}
