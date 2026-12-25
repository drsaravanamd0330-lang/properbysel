import Link from "next/link";
import { cookies } from "next/headers";
import { BRAND } from "@/lib/config";
import { AccountMenu } from "./AccountMenu";
import { LanguageSwitcher } from "./I18n";
import { getT } from "@/lib/i18n";

export async function Header() {
  const c = await cookies();
  const signedIn = !!c.get("pbs_rt") || !!c.get("pbs_at") || !!c.get("pbs_roles")?.value;
  const roles = (c.get("pbs_roles")?.value ?? "").split(",");
  const isStaff = roles.includes("MODERATOR") || roles.includes("ADMIN") || roles.includes("SUPPORT");
  const t = await getT();
  return (
    <header className="site-header">
      <div className="container">
        <Link href="/" className="brand" aria-label={`${BRAND.name} home`}>
          <img src="/brand/mark.svg" alt="" width={36} height={36} />
          <div><strong>{BRAND.name}</strong><span>{BRAND.tagline}</span></div>
        </Link>
        <nav className="nav" aria-label="Main">
          <Link href="/search?transaction=RENT">{t("nav.rent")}</Link>
          <Link href="/search?transaction=SALE">{t("nav.buy")}</Link>
          <Link href="/post-property">{t("nav.sell")}</Link>
          <Link href="/tools">{t("nav.tools")}</Link>
        </nav>
        <div className="spacer" />
        <Link href="/post-property" className="btn btn-primary btn-sm header-post">{t("nav.postProperty")} <span className="badge" style={{ background: "#fff", color: "var(--emerald-700)" }}>{t("nav.free")}</span></Link>
        <LanguageSwitcher />
        <AccountMenu signedIn={signedIn} isStaff={isStaff} />
      </div>
    </header>
  );
}
