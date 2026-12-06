"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CATEGORY_LABEL, PROPERTY_CATEGORIES } from "@pbs/domain";
import type { City } from "@pbs/api-client";
import { useT } from "./I18n";

export function HeroSearch({ cities }: { cities: City[] }) {
  const router = useRouter();
  const t = useT();
  const [tx, setTx] = useState<"RENT" | "SALE" | "SELL">("RENT");
  const [city, setCity] = useState("chennai");
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (tx === "SELL") { router.push("/post-property"); return; }
    const p = new URLSearchParams({ transaction: tx, city });
    if (q.trim()) p.set("q", q.trim());
    if (category) p.set("category", category);
    router.push(`/search?${p}`);
  }
  return (
    <form className="search-box" onSubmit={submit} role="search" aria-label="Property search">
      <div className="tabs" role="tablist" aria-label={t("search.lookingFor")}>
        {([["RENT", t("nav.rent")], ["SALE", t("nav.buy")], ["SELL", t("nav.sell")]] as const).map(([v, label]) => (
          <button key={v} type="button" role="tab" aria-selected={tx === v} className="tab" onClick={() => setTx(v)}>{label}</button>
        ))}
      </div>
      {tx === "SELL" ? (
        <div className="row"><p style={{ margin: 0 }}>{t("search.sellPitch")}</p><div className="spacer" /><button className="btn btn-primary">{t("nav.postProperty")}</button></div>
      ) : (
        <div className="search-row">
          <div><label htmlFor="hs-city" className="small">{t("search.city")}</label>
            <select id="hs-city" value={city} onChange={(e) => setCity(e.target.value)}>
              {cities.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select></div>
          <div><label htmlFor="hs-q" className="small">{t("search.where")}</label>
            <input id="hs-q" className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("search.wherePlaceholder")} /></div>
          <div><label htmlFor="hs-cat" className="small">{t("search.type")}</label>
            <select id="hs-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">{t("search.allTypes")}</option>
              {PROPERTY_CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
            </select></div>
          <div style={{ alignSelf: "end" }}><button className="btn btn-primary" style={{ width: "100%" }}>{t("search.submit")}</button></div>
        </div>
      )}
    </form>
  );
}
