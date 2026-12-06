"use client";
import { useState } from "react";
import { ApiError } from "@pbs/api-client";
import { api } from "@/lib/client-api";
import { fmtDate } from "@/lib/format";

const KINDS = {
  PROPERTY_VISITED: "Property visit completed (staff saw the property and it matched the listing)",
  DOCUMENTS_REVIEWED: "Documents reviewed (staff looked at the uploaded papers; does not prove title)",
  IDENTITY_REVIEWED: "Identity reviewed (advertiser's ID was checked; does not prove ownership)",
} as const;

/** Records only what a moderator actually checked. Public labels never claim legal title or government verification. */
export function VerificationPanel({ listingId, ownerId, records, onChange }: { listingId: string; ownerId: string; records: { id: string; kind: string; note: string | null; createdAt: string }[]; onChange: () => void }) {
  const [kind, setKind] = useState<keyof typeof KINDS>("PROPERTY_VISITED");
  const [note, setNote] = useState(""); const [msg, setMsg] = useState<string | null>(null);
  async function add() {
    setMsg(null);
    try {
      await api.admin.addVerification(kind === "IDENTITY_REVIEWED" ? { kind, userId: ownerId, note } : { kind, listingId, note });
      setNote(""); setMsg("Recorded."); onChange();
    } catch (e) { setMsg(e instanceof ApiError ? e.message : "Could not record"); }
  }
  return (
    <section className="card card-pad">
      <h2 style={{ fontSize: "1.05rem" }}>Verification checks</h2>
      {records.length === 0 ? <p className="small muted">No checks recorded for this listing.</p> : <ul className="small">{records.map((r) => <li key={r.id}><b>{r.kind.replace(/_/g, " ").toLowerCase()}</b> · {fmtDate(r.createdAt)} · {r.note} <button className="btn btn-ghost btn-sm" onClick={async () => { await api.admin.removeVerification(r.id); onChange(); }}>Remove</button></li>)}</ul>}
      <div className="field"><label htmlFor="vk">What did you check?</label><select id="vk" className="input" value={kind} onChange={(e) => setKind(e.target.value as keyof typeof KINDS)}>{Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
      <div className="field"><label htmlFor="vn">Note (who, when, what you saw)</label><input id="vn" className="input" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} /></div>
      <button className="btn btn-ghost btn-sm" disabled={note.trim().length < 5} onClick={add}>Record check</button>
      {msg && <p className="small" role="status">{msg}</p>}
    </section>
  );
}
