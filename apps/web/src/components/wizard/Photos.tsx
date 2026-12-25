"use client";
import { useRef, useState } from "react";
import { ApiError, type OwnerListing } from "@pbs/api-client";
import { api } from "@/lib/client-api";

export function Photos({ listing, onChange }: { listing: OwnerListing; onChange: (l: OwnerListing) => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [docMsg, setDocMsg] = useState<string | null>(null);
  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true); setErr(null);
    for (const f of Array.from(files)) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) { setErr(`${f.name}: photos must be JPEG, PNG or WebP`); continue; }
      if (f.size > 8 * 1024 * 1024) { setErr(`${f.name} is larger than 8 MB`); continue; }
      const fd = new FormData(); fd.append("file", f);
      try { await api.listings.uploadPhoto(listing.id, fd); } catch (e) { setErr(`${f.name}: ${e instanceof ApiError ? e.message : "upload failed"}. Try again.`); }
    }
    onChange(await api.listings.get(listing.id)); setBusy(false);
  }
  const drag = useRef<string | null>(null), saving = useRef(false);
  const [over, setOver] = useState<string | null>(null);
  const [moved, setMoved] = useState("");
  /** Shows the new order at once, saves it, and puts back what the server has if that fails. */
  async function move(mediaId: string, to: number, focus?: "earlier" | "later") {
    const from = listing.media.findIndex((m) => m.id === mediaId);
    if (saving.current || from < 0 || from === to || to < 0 || to >= listing.media.length) return;
    saving.current = true; setErr(null);
    const media = [...listing.media];
    media.splice(to, 0, ...media.splice(from, 1));
    onChange({ ...listing, media });
    if (focus) requestAnimationFrame(() => document.getElementById(`${focus}-${mediaId}`)?.focus());
    try { await api.listings.orderPhotos(listing.id, media.map((m) => m.id)); setMoved(`Photo moved to position ${to + 1} of ${media.length}. Order saved.`); }
    catch (e) { setMoved(""); setErr(e instanceof ApiError ? e.message : "Could not save the order"); onChange(await api.listings.get(listing.id).catch(() => listing)); }
    finally { saving.current = false; }
  }
  async function remove(mediaId: string) { await api.listings.deletePhoto(listing.id, mediaId); onChange(await api.listings.get(listing.id)); }
  async function uploadDoc(files: FileList | null) {
    const f = files?.[0]; if (!f) return;
    const fd = new FormData(); fd.append("label", f.name); fd.append("file", f);
    try { await api.listings.uploadDocument(listing.id, fd); setDocMsg(`${f.name} uploaded privately.`); } catch (e) { setDocMsg(e instanceof ApiError ? e.message : "Upload failed"); }
  }
  return (
    <div className="stack">
      <p className="muted small">Add at least 3 clear photos. We remove location data (GPS) from photos automatically. JPEG, PNG or WebP, up to 8 MB each. The first photo is the cover. Drag photos or use the arrows to change the order.</p>
      <label className="btn btn-navy" style={{ width: "fit-content" }}>{busy ? "Uploading…" : "Add photos"}<input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => upload(e.target.files)} disabled={busy} /></label>
      <p className="small muted" role="status" style={{ margin: 0 }}>{moved}</p>
      {err && <div className="alert alert-error" role="alert">{err}</div>}
      {listing.media.length === 0 ? <div className="empty card">No photos yet.</div> : (
        <ul className="photo-grid" aria-label="Photos in the order buyers see them">{listing.media.map((m, i) => (
          <li key={m.id} draggable={listing.media.length > 1} className={over === m.id ? "drop" : undefined}
            onDragStart={(e) => { drag.current = m.id; e.dataTransfer.effectAllowed = "move"; }} onDragEnd={() => { drag.current = null; setOver(null); }}
            onDragOver={(e) => { if (drag.current) { e.preventDefault(); setOver(m.id); } }} onDrop={(e) => { e.preventDefault(); setOver(null); if (drag.current) move(drag.current, i); }}>
            <img src={`/api/proxy${m.url}`} alt={`Photo ${i + 1}`} draggable={false} />
            {i === 0 && <span className="badge badge-ok cover">Cover photo</span>}
            <button className="btn btn-sm btn-danger remove" onClick={() => remove(m.id)} aria-label={`Remove photo ${i + 1}`}>✕</button>
            {listing.media.length > 1 && <div className="row photo-move">
              <button id={`earlier-${m.id}`} className="btn btn-ghost btn-sm" aria-disabled={i === 0} aria-label={`Move photo ${i + 1} earlier`} onClick={() => move(m.id, i - 1, "earlier")}>←</button>
              <button id={`later-${m.id}`} className="btn btn-ghost btn-sm" aria-disabled={i === listing.media.length - 1} aria-label={`Move photo ${i + 1} later`} onClick={() => move(m.id, i + 1, "later")}>→</button>
              {i > 0 && <button className="btn btn-ghost btn-sm" aria-label={`Make photo ${i + 1} the cover`} onClick={() => move(m.id, 0, "later")}>Cover</button>}
            </div>}
          </li>))}</ul>
      )}
      <div className="card card-pad"><h2 style={{ fontSize: "1rem" }}>Supporting documents (optional, private)</h2>
        <p className="small muted">For example a patta, tax receipt or approval letter. Only you and ProperBySel moderators can see these. Do not upload Aadhaar.</p>
        <input type="file" accept="application/pdf,image/jpeg,image/png" onChange={(e) => uploadDoc(e.target.files)} aria-label="Upload a private document" />
        {docMsg && <p className="small" role="status">{docMsg}</p>}
      </div>
    </div>
  );
}
