"use client";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/client-api";
import { useApi, Loading, ErrorBox } from "@/components/useApi";
import { fmtDateTime } from "@/lib/format";
import { CATEGORY_TEXT, STATUS_TEXT } from "@/lib/support";

export default function AdminSupport() {
  const [status, setStatus] = useState(""); const [category, setCategory] = useState(""); const [overdue, setOverdue] = useState(false);
  const { data, error, loading, reload } = useApi(() => api.admin.tickets({ status: status || undefined, category: category || undefined, overdue: overdue ? "1" : undefined }), [status, category, overdue]);
  return (
    <div className="stack">
      <div className="row" style={{ flexWrap: "wrap" }}><h1 style={{ margin: 0 }}>Support &amp; grievances</h1><div className="spacer" />
        <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">Open (all)</option>{Object.entries(STATUS_TEXT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select aria-label="Topic" value={category} onChange={(e) => setCategory(e.target.value)}><option value="">All topics</option>{Object.entries(CATEGORY_TEXT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <label className="row small"><input type="checkbox" checked={overdue} onChange={(e) => setOverdue(e.target.checked)} /> Overdue only</label>
      </div>
      <p className="small muted">Grievances: acknowledge within 24 hours, resolve within 15 days (defaults from the IT Rules, 2021; confirm with counsel). Priority 1 sorts first.</p>
      {loading && <Loading />}
      {error && <ErrorBox error={error} retry={reload} />}
      {data && (data.items.length === 0 ? <div className="empty card">Nothing in this queue.</div> : <div className="table-wrap card"><table className="table">
        <thead><tr><th>#</th><th>Subject</th><th>Topic</th><th>Status</th><th>From</th><th>Due</th></tr></thead>
        <tbody>{data.items.map((t) => <tr key={t.id}>
          <td>{t.number}</td><td><Link href={`/admin/support/${t.id}`}>{t.subject}</Link>{t.priority === 1 && <span className="badge" style={{ marginLeft: 6 }}>P1</span>}</td>
          <td className="small">{CATEGORY_TEXT[t.category]}</td><td className="small">{STATUS_TEXT[t.status]}</td><td className="small">{t.requester.name ?? "—"}</td>
          <td className="small">{t.ackOverdue ? <span className="overdue">Acknowledgement overdue</span> : t.resolveOverdue ? <span className="overdue">Resolution overdue</span> : t.resolveDueAt ? fmtDateTime(t.resolveDueAt) : ""}</td>
        </tr>)}</tbody></table></div>)}
    </div>
  );
}
