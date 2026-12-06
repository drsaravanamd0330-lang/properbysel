"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ApiError, type TicketCategory } from "@pbs/api-client";
import { CATEGORY_TEXT, STATUS_TEXT } from "@/lib/support";
import { api } from "@/lib/client-api";
import { useApi, Loading, ErrorBox } from "@/components/useApi";
import { fmtDate } from "@/lib/format";

function SupportInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const { data, error, loading, reload } = useApi(() => api.me.tickets());
  const [category, setCategory] = useState<TicketCategory>((sp.get("category") as TicketCategory) || "GENERAL");
  const [subject, setSubject] = useState(""); const [message, setMessage] = useState("");
  const [errs, setErrs] = useState<Record<string, string>>({}); const [msg, setMsg] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErrs({}); setMsg(null); setBusy(true);
    try {
      const t = await api.support.create({ category, subject, message, listingId: sp.get("listing") ?? undefined, orderId: sp.get("order") ?? undefined });
      router.push(`/dashboard/support/${t.id}`);
    } catch (x) { if (x instanceof ApiError) { setErrs(x.fieldErrors); setMsg(x.message); } else setMsg("Could not send. Try again."); }
    finally { setBusy(false); }
  }
  return (
    <div className="stack">
      <h1 style={{ margin: 0 }}>Help &amp; support</h1>
      <p className="muted small">Read the <Link href="/help">help centre</Link> and <Link href="/safety">safety tips</Link> first; many answers are there. For urgent safety issues, contact the police on 112.</p>
      <form className="card card-pad" onSubmit={submit} noValidate>
        <h2 style={{ marginTop: 0, fontSize: "1.15rem" }}>New request</h2>
        <div className="field"><label htmlFor="cat">Topic</label><select id="cat" className="input" value={category} onChange={(e) => setCategory(e.target.value as TicketCategory)}>{Object.entries(CATEGORY_TEXT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
        {category === "GRIEVANCE" && <div className="alert alert-info small">Grievances are acknowledged within 24 hours and resolved within 15 days, as set out on the <Link href="/grievance">grievance redressal page</Link>.</div>}
        <div className="field"><label htmlFor="sub">Subject</label><input id="sub" className="input" value={subject} maxLength={150} onChange={(e) => setSubject(e.target.value)} aria-invalid={!!errs.subject} />{errs.subject && <p className="field-error">{errs.subject}</p>}</div>
        <div className="field"><label htmlFor="msg">Describe the problem</label><textarea id="msg" className="input" rows={5} maxLength={4000} value={message} onChange={(e) => setMessage(e.target.value)} aria-invalid={!!errs.message} />{errs.message && <p className="field-error">{errs.message}</p>}
          <p className="small muted">Do not share OTPs, passwords, Aadhaar or bank details.</p></div>
        {msg && <p className="field-error" role="alert">{msg}</p>}
        <button className="btn btn-primary" disabled={busy}>{busy ? "Sending…" : "Send request"}</button>
      </form>
      <h2 style={{ fontSize: "1.15rem", marginBottom: 0 }}>Your requests</h2>
      {loading && <Loading />}
      {error && <ErrorBox error={error} retry={reload} />}
      {data && data.items.length === 0 && <div className="empty card">No requests yet.</div>}
      {data && data.items.map((t) => (
        <Link key={t.id} href={`/dashboard/support/${t.id}`} className="card card-pad row" style={{ textDecoration: "none", color: "inherit" }}>
          <div style={{ flex: 1 }}><b>#{t.number} {t.subject}</b><div className="small muted">{CATEGORY_TEXT[t.category]} · updated {fmtDate(t.updatedAt)}</div></div>
          <span className="badge">{STATUS_TEXT[t.status]}</span>
        </Link>
      ))}
    </div>
  );
}

export default function Support() { return <Suspense><SupportInner /></Suspense>; }
