"use client";
import { useState } from "react";
import { ApiError, type VerificationRequestView } from "@pbs/api-client";
import { api } from "@/lib/client-api";
import { fmtDate } from "@/lib/format";

const KINDS = {
  PROPERTY_VISITED: "Property visit completed (staff saw the property and it matched the listing)",
  DOCUMENTS_REVIEWED: "Documents reviewed (staff looked at the uploaded papers; does not prove title)",
  IDENTITY_REVIEWED: "Identity reviewed (advertiser's ID was checked; does not prove ownership)",
} as const;

/** Records only what a moderator actually checked. Public labels never claim legal title or government verification. */
export function VerificationPanel({ listingId, ownerId, records, requests, onChange }: { requests: VerificationRequestView[]; listingId: string; ownerId: string; records: { id: string; kind: string; note: string | null; createdAt: string }[]; onChange: () => void }) {
  const [kind, setKind] = useState<keyof typeof KINDS>("PROPERTY_VISITED");
  const [note, setNote] = useState(""); const [msg, setMsg] = useState<string | null>(null);
  async function add() {
    setMsg(null);
    try {
      await api.admin.addVerification(kind === "IDENTITY_REVIEWED" ? { kind, userId: ownerId, note } : { kind, listingId, note });
      setNote(""); setMsg("Recorded."); onChange();
    } catch (e) { setMsg(e instanceof ApiError ? e.message : "Could not record"); }
  }
  const waiting = requests.filter((r) => r.status === "PENDING" || r.status === "NEEDS_INFO");
  return (
    <section className="card card-pad">
      <h2 style={{ fontSize: "1.05rem" }}>Verification checks</h2>
      {records.length === 0 ? <p className="small muted">No checks recorded for this listing.</p> : <ul className="small">{records.map((r) => <li key={r.id}><b>{r.kind.replace(/_/g, " ").toLowerCase()}</b> · {fmtDate(r.createdAt)} · {r.note} <button className="btn btn-ghost btn-sm" onClick={async () => { await api.admin.removeVerification(r.id); onChange(); }}>Remove</button></li>)}</ul>}
      {waiting.map((r) => <RequestCard key={r.id} r={r} onChange={onChange} />)}
      <div className="field"><label htmlFor="vk">What did you check?</label><select id="vk" className="input" value={kind} onChange={(e) => setKind(e.target.value as keyof typeof KINDS)}>{Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
      <div className="field"><label htmlFor="vn">Note (who, when, what you saw)</label><input id="vn" className="input" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} /></div>
      <button className="btn btn-ghost btn-sm" disabled={note.trim().length < 5} onClick={add}>Record check</button>
      {msg && <p className="small" role="status">{msg}</p>}
    </section>
  );
}

/** The advertiser's request for a check, answered here with the listing and documents in view. */
function RequestCard({ r, onChange }: { r: VerificationRequestView; onChange: () => void }) {
  const [note, setNote] = useState(""); const [msg, setMsg] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  async function decide(d: "APPROVE" | "NEEDS_INFO" | "DECLINE") {
    setBusy(true); setMsg(null);
    try { await api.admin.decideVerification(r.id, d, note.trim()); onChange(); }
    catch (e) { setMsg(e instanceof ApiError ? e.message : "Could not save"); } finally { setBusy(false); }
  }
  return (
    <div className="alert alert-info stack" data-testid="check-request">
      <div><b>Requested: {r.kind === "PROPERTY_VISITED" ? "property visit" : "document review"}</b> · {fmtDate(r.createdAt)}{r.message && <> · “{r.message}”</>}</div>
      {r.status === "NEEDS_INFO" ? <p className="small" style={{ margin: 0 }}>Waiting for the advertiser. You asked: {r.staffNote}</p> : <>
        <label className="small">Note<textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} /></label>
        <p className="small" style={{ margin: 0 }}>When you approve, the note is the staff record of what you saw. Otherwise the advertiser reads it.</p>
        <div className="row"><button className="btn btn-primary btn-sm" disabled={busy || note.trim().length < 5} onClick={() => decide("APPROVE")}>Approve check</button>
          <button className="btn btn-ghost btn-sm" disabled={busy || note.trim().length < 5} onClick={() => decide("NEEDS_INFO")}>Ask for more</button>
          <button className="btn btn-ghost btn-sm" disabled={busy || note.trim().length < 5} onClick={() => decide("DECLINE")}>Decline check</button></div></>}
      {msg && <p className="field-error" role="alert">{msg}</p>}
    </div>
  );
}
