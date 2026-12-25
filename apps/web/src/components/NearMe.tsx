"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LocateFixed } from "lucide-react";
import { approximateCoord } from "@pbs/domain";

/** Optional: asks for location only on click, and rounds it to about 1 km before it leaves the browser. */
export function NearMe({ active }: { active: boolean }) {
  const router = useRouter(), sp = useSearchParams();
  const [busy, setBusy] = useState(false), [err, setErr] = useState<string | null>(null);
  function locate() {
    setErr(null);
    if (!navigator.geolocation) { setErr("Your browser does not share location. Choose a city or locality instead."); return; }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      const p = new URLSearchParams(sp.toString());
      for (const k of ["bbox", "city", "locality", "page"]) p.delete(k);
      p.set("near", `${approximateCoord(coords.latitude).toFixed(2)},${approximateCoord(coords.longitude).toFixed(2)}`);
      setBusy(false); router.push(`/search?${p}`);
    }, () => { setBusy(false); setErr("We could not get your location. Choose a city or locality instead."); }, { maximumAge: 600_000, timeout: 10_000 });
  }
  return <>
    <button type="button" className={`btn btn-sm ${active ? "btn-navy" : "btn-ghost"}`} aria-pressed={active} disabled={busy} onClick={locate}><LocateFixed size={16} aria-hidden />{busy ? "Finding you…" : "Near me"}</button>
    {err && <span className="field-error" role="alert">{err}</span>}
  </>;
}
