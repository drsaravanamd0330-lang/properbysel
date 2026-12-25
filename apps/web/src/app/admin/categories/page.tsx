"use client";
import { useState } from "react";
import { AMENITIES, type Amenity, type CategoryGroup, type FieldType, type PropertyField } from "@pbs/domain";
import { ApiError, type AdminPropertyType } from "@pbs/api-client";
import { api } from "@/lib/client-api";
import { useApi, Loading, ErrorBox } from "@/components/useApi";
import { AMENITY_LABEL } from "@/lib/format";

const GROUPS: Record<CategoryGroup, string> = { RESIDENTIAL: "Homes (bedrooms, furnishing, carpet area)", LAND: "Land (plot area, frontage, road access)", COMMERCIAL: "Commercial (built-up area, power, washrooms)" };
const ANSWERS: Record<FieldType, string> = { TEXT: "Short text", NUMBER: "Number", YES_NO: "Yes or no", CHOICE: "Choose from a list" };
/** Editing form of a field: options are one per line, and a new field has no key yet. */
type Row = Omit<PropertyField, "key" | "options"> & { id: string; key?: string; options: string };
const toRow = (f: PropertyField): Row => ({ ...f, id: f.key, options: (f.options ?? []).join("\n") });

function Editor({ t, onSaved }: { t: AdminPropertyType; onSaved: (m: string) => void }) {
  const [label, setLabel] = useState(t.label);
  const [amenities, setAmenities] = useState<Amenity[]>(t.amenities);
  const [rows, setRows] = useState<Row[]>(t.fields.map(toRow));
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (id: string, p: Partial<Row>) => setRows((r) => r.map((x) => (x.id === id ? { ...x, ...p } : x)));
  async function save(extra: { isActive?: boolean } = {}) {
    setBusy(true); setErr(null);
    try {
      await api.admin.updatePropertyType(t.code, {
        version: t.version, label: label.trim(), amenities, ...extra,
        fields: rows.map(({ id: _, options, unit, ...f }) => ({ ...f, ...(f.type === "NUMBER" && unit?.trim() ? { unit: unit.trim() } : {}), ...(f.type === "CHOICE" ? { options: options.split("\n").map((o) => o.trim()).filter(Boolean) } : {}) })),
      });
      onSaved(extra.isActive === undefined ? `${label} saved.` : extra.isActive ? `${label} is now on offer.` : `${label} is hidden. Listings that use it stay live.`);
    } catch (e) { setErr(e instanceof ApiError ? Object.values(e.fieldErrors)[0] ?? e.message : "Could not save"); setBusy(false); }
  }
  return (
    <div className="stack" style={{ marginTop: 12 }}>
      <div className="field"><label htmlFor={`l-${t.code}`}>Name shown to people</label><input id={`l-${t.code}`} className="input" maxLength={60} value={label} onChange={(e) => setLabel(e.target.value)} /></div>
      <p className="small muted" style={{ margin: 0 }}>Standard questions: {GROUPS[t.group]}. These come with the group and cannot be changed here.</p>
      <h3 style={{ margin: 0, fontSize: "1rem" }}>Extra questions</h3>
      <p className="small muted" style={{ margin: 0 }}>Answers show on the public page. Do not ask for personal details, or about religion, caste or diet. A saved question can be switched off but not removed, and older listings keep showing their answer.</p>
      {rows.length === 0 && <p className="small">None yet.</p>}
      {rows.map((f, i) => (
        <fieldset key={f.id} className="card card-pad" style={{ margin: 0, opacity: f.isActive ? 1 : 0.7 }}><legend className="small"><b>Question {i + 1}</b>{!f.isActive && " (switched off)"}</legend>
          <div className="grid-2">
            <div className="field"><label htmlFor={`n-${f.id}`}>Name</label><input id={`n-${f.id}`} className="input" maxLength={60} value={f.label} onChange={(e) => set(f.id, { label: e.target.value })} placeholder="e.g. Facing" /></div>
            <div className="field"><label htmlFor={`t-${f.id}`}>Kind of answer</label><select id={`t-${f.id}`} value={f.type} disabled={!!f.key} onChange={(e) => set(f.id, { type: e.target.value as FieldType })}>{Object.entries(ANSWERS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
          </div>
          {f.type === "NUMBER" && <div className="field"><label htmlFor={`u-${f.id}`}>Unit (optional)</label><input id={`u-${f.id}`} className="input" maxLength={12} value={f.unit ?? ""} onChange={(e) => set(f.id, { unit: e.target.value })} placeholder="e.g. ft" /></div>}
          {f.type === "CHOICE" && <div className="field"><label htmlFor={`o-${f.id}`}>Choices, one per line</label><textarea id={`o-${f.id}`} rows={4} value={f.options} onChange={(e) => set(f.id, { options: e.target.value })} /></div>}
          <div className="row"><label className="check"><input type="checkbox" checked={f.required} onChange={(e) => set(f.id, { required: e.target.checked })} />Must be answered</label>
            {f.key ? <label className="check"><input type="checkbox" checked={f.isActive} onChange={(e) => set(f.id, { isActive: e.target.checked })} />Ask this question</label>
              : <button type="button" className="btn btn-ghost btn-sm" onClick={() => setRows((r) => r.filter((x) => x.id !== f.id))}>Remove</button>}</div>
        </fieldset>
      ))}
      <button type="button" className="btn btn-ghost btn-sm" style={{ width: "fit-content" }} disabled={rows.length >= 30} onClick={() => setRows((r) => [...r, { id: `new-${Date.now()}`, label: "", type: "TEXT", options: "", required: false, isActive: true }])}>Add a question</button>
      <details><summary>Amenities people can tick ({amenities.length} of {AMENITIES.length})</summary>
        <div className="grid-2">{AMENITIES.map((a) => <label key={a} className="check"><input type="checkbox" checked={amenities.includes(a)} onChange={(e) => setAmenities((x) => (e.target.checked ? [...x, a] : x.filter((y) => y !== a)))} />{AMENITY_LABEL(a)}</label>)}</div></details>
      {err && <div className="alert alert-error" role="alert">{err}</div>}
      <div className="row"><button className="btn btn-primary btn-sm" disabled={busy || label.trim().length < 2} onClick={() => save()}>Save changes</button>
        <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => save({ isActive: !t.isActive })}>{t.isActive ? "Save and hide from people" : "Save and put on offer"}</button></div>
    </div>
  );
}

export default function PropertyTypes() {
  const { data, error, loading, reload } = useApi(() => api.admin.propertyTypes());
  const [open, setOpen] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [label, setLabel] = useState(""); const [group, setGroup] = useState<CategoryGroup>("RESIDENTIAL");
  const [err, setErr] = useState<string | null>(null);
  async function create(e: React.FormEvent) {
    e.preventDefault(); setErr(null); setMsg(null);
    try {
      const t = await api.admin.createPropertyType({ label: label.trim(), group, amenities: group === "LAND" ? [] : [...AMENITIES] });
      setLabel(""); setOpen(t.code); setMsg(`${t.label} added. It stays hidden until you put it on offer.`); reload();
    } catch (x) { setErr(x instanceof ApiError ? x.message : "Could not add"); }
  }
  return (
    <div className="stack">
      <h1 style={{ margin: 0 }}>Property types</h1>
      <p className="small muted" style={{ margin: 0 }}>What people can post and search for. Changes reach the website and app within a minute or so. Every change is recorded in the audit log.</p>
      {msg && <div className="alert alert-info" role="status">{msg}</div>}
      <form className="card card-pad" onSubmit={create}>
        <h2 style={{ marginTop: 0, fontSize: "1.15rem" }}>Add a property type</h2>
        <div className="grid-2">
          <div className="field"><label htmlFor="new-l">Name</label><input id="new-l" className="input" maxLength={60} value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Row house" /></div>
          <div className="field"><label htmlFor="new-g">Group (cannot be changed later)</label><select id="new-g" value={group} onChange={(e) => setGroup(e.target.value as CategoryGroup)}>{Object.entries(GROUPS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
        </div>
        {err && <p className="field-error" role="alert">{err}</p>}
        <button className="btn btn-primary btn-sm" disabled={label.trim().length < 2}>Add</button>
      </form>
      {!data && (loading ? <Loading /> : <ErrorBox error={error ?? "Could not load"} retry={reload} />)}
      {data?.items.map((t) => (
        <section key={t.code} className="card card-pad" data-testid={`type-${t.code}`}>
          <div className="row"><b>{t.label}</b><span className={`badge ${t.isActive ? "badge-ok" : ""}`}>{t.isActive ? "On offer" : "Hidden"}</span><span className="small muted">{t.listingCount} {t.listingCount === 1 ? "listing" : "listings"} · extra questions: {t.fields.filter((f) => f.isActive).length}</span><div className="spacer" />
            <button className="btn btn-ghost btn-sm" aria-expanded={open === t.code} aria-label={`${open === t.code ? "Close" : "Edit"} ${t.label}`} onClick={() => setOpen(open === t.code ? null : t.code)}>{open === t.code ? "Close" : "Edit"}</button></div>
          {open === t.code && <Editor key={t.version} t={t} onSaved={(m) => { setMsg(m); setErr(null); reload(); }} />}
        </section>
      ))}
    </div>
  );
}
