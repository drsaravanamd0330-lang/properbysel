import Link from "next/link";
import { publicApi, propertyTypes } from "@/lib/server-api";
import { BRAND } from "@/lib/config";
import { HeroSearch } from "@/components/HeroSearch";
import { ListingCard } from "@/components/ListingCard";
import type { City, PublicListing } from "@pbs/api-client";
import { getT } from "@/lib/i18n";

export default async function Home() {
  let cities: City[] = [], listings: PublicListing[] = [], localities: { name: string; slug: string }[] = [], failed = false;
  try {
    const [c, s, l] = await Promise.all([publicApi.geo.cities(), publicApi.search({ city: "chennai", pageSize: 8 }), publicApi.geo.localities("chennai")]);
    cities = c.items; listings = s.items; localities = l.items;
  } catch { failed = true; }
  const [t, types] = await Promise.all([getT(), propertyTypes()]);

  return (
    <>
      <section className="hero">
        <div className="container stack">
          <div className="tag">{BRAND.secondary}</div>
          <h1>{BRAND.positioning}</h1>
          <p style={{ color: "#DCE6F2", maxWidth: 620, marginTop: 0 }}>{t("home.lede")}</p>
          <HeroSearch cities={cities.length ? cities : [{ id: "", name: "Chennai", slug: "chennai", state: "Tamil Nadu" }]} types={types.map(({ code, label }) => ({ code, label }))} />
        </div>
      </section>

      <div className="container">
        {failed && <div className="alert alert-error" role="alert">{t("home.loadFailed")}</div>}

        <section className="section" aria-labelledby="cat-h">
          <h2 id="cat-h">{t("home.browseByType")}</h2>
          <div className="cat-grid">
            {types.map((c) => <Link key={c.code} className="card cat" href={`/search?category=${c.code}&city=chennai`}>{c.label}</Link>)}
          </div>
        </section>

        <section className="section" aria-labelledby="feat-h">
          <div className="row"><h2 id="feat-h" style={{ margin: 0 }}>{t("home.latestIn", { city: "Chennai" })}</h2><div className="spacer" /><Link href="/search?city=chennai">{t("home.viewAll")}</Link></div>
          <p className="small muted">{t("home.sponsoredNote")}</p>
          {listings.length ? <div className="listing-grid">{listings.map((l) => <ListingCard key={l.id} l={l} />)}</div>
            : !failed && <div className="empty card">{t("home.noListings")} <Link href="/post-property">{t("home.beFirst")}</Link></div>}
        </section>

        <section className="section" aria-labelledby="loc-h">
          <h2 id="loc-h">{t("home.popularLocalities", { city: "Chennai" })}</h2>
          <div className="row">{localities.map((l) => <Link key={l.slug} className="badge" style={{ padding: "8px 12px", textDecoration: "none" }} href={`/search?city=chennai&locality=${l.slug}`}>{l.name}</Link>)}</div>
        </section>

        <section className="section" aria-labelledby="how-h">
          <h2 id="how-h">{t("home.howItWorks")}</h2>
          <ol className="steps" style={{ padding: 0 }}>
            <li className="card"><h3>{t("home.step1.title")}</h3><p className="muted small">{t("home.step1.body")}</p></li>
            <li className="card"><h3>{t("home.step2.title")}</h3><p className="muted small">{t("home.step2.body")}</p></li>
            <li className="card"><h3>{t("home.step3.title")}</h3><p className="muted small">{t("home.step3.body")}</p></li>
          </ol>
          <p className="small"><Link href="/pricing">{t("footer.pricing")}</Link> · <Link href="/safety">{t("footer.safety")}</Link> · <Link href="/help">{t("footer.help")}</Link> · <Link href="/tools">{t("footer.tools")}</Link></p>
        </section>
      </div>
    </>
  );
}
