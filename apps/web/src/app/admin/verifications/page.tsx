"use client";
import { useState } from "react";
import Link from "next/link";
import type { VerificationRequestStatus } from "@pbs/api-client";
import { api } from "@/lib/client-api";
import { useApi, Loading, ErrorBox } from "@/components/useApi";
import { fmtDateTime, statusLabel } from "@/lib/format";

export default function VerificationQueue() {
  const [status, setStatus] = useState<VerificationRequestStatus>("PENDING");
  const { data, error, loading, reload } = useApi(() => api.admin.verificationRequests(status), [status]);
  return (
    <div className="stack">
      <div className="row"><h1 style={{ margin: 0 }}>Verification requests</h1><div className="spacer" />
        <select aria-label="Filter" value={status} onChange={(e) => setStatus(e.target.value as VerificationRequestStatus)}><option value="PENDING">Waiting for us</option><option value="NEEDS_INFO">Waiting for the advertiser</option><option value="APPROVED">Approved</option><option value="DECLINED">Declined</option><option value="CANCELLED">Cancelled</option></select></div>
      <p className="small muted">Advertisers ask for a property visit or a document review here. Open the listing to see its address and documents, then record what you checked. A label never means legal title or government approval.</p>
      {loading && <Loading />}
      {error && <ErrorBox error={error} retry={reload} />}
      {data && data.items.length === 0 && <div className="empty card"><h2>No requests here</h2></div>}
      {data && data.items.length > 0 && <div className="table-wrap card"><table className="table">
        <thead><tr><th>Listing</th><th>Check</th><th>Message</th><th>Asked</th><th><span className="sr-only">Open</span></th></tr></thead>
        <tbody>{data.items.map((r) => <tr key={r.id}>
          <td><b>{r.listing.title ?? "Untitled"}</b><div className="small muted">{r.requester.name ?? "Advertiser"} · {r.listing.locality ?? "No locality"} · {statusLabel(r.listing.status)}</div></td>
          <td>{r.kind === "PROPERTY_VISITED" ? "Property visit" : `Document review (${r.listing.documentCount} files)`}</td>
          <td className="small">{r.message ?? "None"}{r.staffNote && <div className="muted">Our note: {r.staffNote}</div>}</td>
          <td className="small">{fmtDateTime(r.createdAt)}</td>
          <td><Link className="btn btn-navy btn-sm" href={`/admin/listings/${r.listing.id}`}>Open</Link></td>
        </tr>)}</tbody></table></div>}
    </div>
  );
}
