"use client";
import { useState } from "react";
import { ApiError, type AdminPlan } from "@pbs/api-client";
import { api } from "@/lib/client-api";
import { useApi, Loading, ErrorBox } from "@/components/useApi";
import { inrExact } from "@/lib/format";

function PlanRow({ p, onSaved }: { p: AdminPlan; onSaved: (m: string) => void }) {
  const [price, setPrice] = useState(String(p.pricePaise / 100)); const [quota, setQuota] = useState(p.listingQuota === null ? "" : String(p.listingQuota)); const [active, setActive] = useState(p.isActive);
  return <tr>
    <td><b>{p.name}</b><div className="small muted">{p.code} · {p.durationDays} days</div></td>
    <td><input className="input" style={{ width: 110 }} inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} aria-label={`${p.name} price in rupees`} /><div className="small muted">now {inrExact(p.pricePaise)} + GST</div></td>
    <td>{p.kind === "ADVERTISER_SUBSCRIPTION" ? <input className="input" style={{ width: 80 }} inputMode="numeric" value={quota} onChange={(e) => setQuota(e.target.value)} aria-label={`${p.name} listing quota`} /> : "—"}</td>
    <td><input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} aria-label={`${p.name} on sale`} /></td>
    <td><button className="btn btn-ghost btn-sm" onClick={async () => {
      try { await api.admin.updatePlan(p.id, { pricePaise: Math.round(Number(price) * 100), isActive: active, ...(p.kind === "ADVERTISER_SUBSCRIPTION" && quota ? { listingQuota: Number(quota) } : {}) }); onSaved(`${p.name} saved. Existing orders keep their amounts.`); }
      catch (e) { onSaved(e instanceof ApiError ? e.message : "Could not save"); }
    }}>Save</button></td>
  </tr>;
}

export default function AdminSettings() {
  const cities = useApi(() => api.admin.cities());
  const plans = useApi(() => api.admin.plans());
  const [msg, setMsg] = useState<string | null>(null);
  const [cityName, setCityName] = useState(""); const [state, setState] = useState("Tamil Nadu");
  const [loc, setLoc] = useState<Record<string, { name: string; pin: string }>>({});
  async function act(fn: () => Promise<unknown>, ok: string) { setMsg(null); try { await fn(); setMsg(ok); } catch (e) { setMsg(e instanceof ApiError ? e.message : "Failed"); } }
  return (
    <div className="stack">
      <h1 style={{ margin: 0 }}>Settings</h1>
      {msg && <div className="alert alert-info" role="status">{msg}</div>}
      <section className="card card-pad">
        <h2 style={{ marginTop: 0, fontSize: "1.15rem" }}>Plans and prices</h2>
        <p className="small muted">Prices are business assumptions, shown before 18% GST. Changes apply to new orders only.</p>
        {plans.loading ? <Loading /> : plans.error ? <ErrorBox error={plans.error} retry={plans.reload} /> : <div className="table-wrap"><table className="table"><thead><tr><th>Plan</th><th>Price (₹)</th><th>Listing quota</th><th>On sale</th><th /></tr></thead><tbody>{plans.data!.items.map((p) => <PlanRow key={p.id} p={p} onSaved={(m) => { setMsg(m); plans.reload(); }} />)}</tbody></table></div>}
      </section>
      <section className="card card-pad">
        <h2 style={{ marginTop: 0, fontSize: "1.15rem" }}>Cities and localities</h2>
        <form className="row" onSubmit={(e) => { e.preventDefault(); act(async () => { await api.admin.createCity({ name: cityName, state, isActive: false }); setCityName(""); cities.reload(); }, "City added (hidden until you switch it on)."); }}>
          <input className="input" style={{ maxWidth: 200 }} placeholder="New city" value={cityName} onChange={(e) => setCityName(e.target.value)} aria-label="City name" />
          <input className="input" style={{ maxWidth: 180 }} value={state} onChange={(e) => setState(e.target.value)} aria-label="State" />
          <button className="btn btn-ghost btn-sm" disabled={cityName.trim().length < 2}>Add city</button>
        </form>
        {cities.loading ? <Loading /> : cities.error ? <ErrorBox error={cities.error} retry={cities.reload} /> : cities.data!.items.map((c) => (
          <details key={c.id} style={{ marginTop: 10 }}>
            <summary><b>{c.name}</b>, {c.state} · {c.localities.length} localities · {c.listingCount} listings · {c.isActive ? "live" : "hidden"}</summary>
            <label className="row small" style={{ marginTop: 6 }}><input type="checkbox" checked={c.isActive} onChange={(e) => act(async () => { await api.admin.updateCity(c.id, { isActive: e.target.checked }); cities.reload(); }, "City updated.")} /> Show this city to users</label>
            <p className="small">{c.localities.map((l) => `${l.name}${l.postcodes.length ? ` (${l.postcodes.join(", ")})` : ""}`).join(" · ") || "No localities yet."}</p>
            <form className="row" onSubmit={(e) => { e.preventDefault(); const v = loc[c.id]; act(async () => { await api.admin.createLocality(c.id, { name: v!.name, postcodes: v!.pin ? v!.pin.split(/[ ,]+/).filter(Boolean) : [] }); setLoc({ ...loc, [c.id]: { name: "", pin: "" } }); cities.reload(); }, "Locality added."); }}>
              <input className="input" style={{ maxWidth: 200 }} placeholder="Locality" value={loc[c.id]?.name ?? ""} onChange={(e) => setLoc({ ...loc, [c.id]: { name: e.target.value, pin: loc[c.id]?.pin ?? "" } })} aria-label={`New locality in ${c.name}`} />
              <input className="input" style={{ maxWidth: 160 }} placeholder="PIN codes" value={loc[c.id]?.pin ?? ""} onChange={(e) => setLoc({ ...loc, [c.id]: { name: loc[c.id]?.name ?? "", pin: e.target.value } })} aria-label="PIN codes" />
              <button className="btn btn-ghost btn-sm" disabled={(loc[c.id]?.name ?? "").trim().length < 2}>Add locality</button>
            </form>
          </details>
        ))}
      </section>
      <section className="card card-pad">
        <h2 style={{ marginTop: 0, fontSize: "1.15rem" }}>Exports</h2>
        <p className="small muted">CSV files for accounting and reporting. They contain no phone numbers or private addresses. Every download is recorded in the audit log.</p>
        <div className="row"><a className="btn btn-ghost btn-sm" href="/api/proxy/v1/admin/exports/listings">Listings CSV</a><a className="btn btn-ghost btn-sm" href="/api/proxy/v1/admin/exports/orders">Orders CSV</a><a className="btn btn-ghost btn-sm" href="/api/proxy/v1/admin/exports/tickets">Support tickets CSV</a></div>
      </section>
    </div>
  );
}
