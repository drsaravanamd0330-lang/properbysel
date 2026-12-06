import Link from "next/link";
import { BRAND } from "@/lib/config";
import { getT } from "@/lib/i18n";

export async function Footer() {
  const t = await getT();
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="row"><img src="/brand/mark.svg" alt="" width={32} height={32} /><strong style={{ color: "#fff", fontSize: "1.1rem" }}>{BRAND.name}</strong></div>
            <p className="small" style={{ marginTop: 8 }}>{BRAND.positioning}<br />{BRAND.secondary}</p>
            <p className="small">{BRAND.ownership}</p>
          </div>
          <div><h3 style={{ color: "#fff" }}>{t("footer.explore")}</h3><ul>
            <li><Link href="/search?transaction=RENT&city=chennai">{t("footer.rentIn", { city: "Chennai" })}</Link></li>
            <li><Link href="/search?transaction=SALE&city=chennai">{t("footer.buyIn", { city: "Chennai" })}</Link></li>
            <li><Link href="/post-property">{t("nav.postProperty")}</Link></li>
            <li><Link href="/pricing">{t("footer.pricing")}</Link></li>
            <li><Link href="/tools">{t("footer.tools")}</Link></li>
          </ul></div>
          <div><h3 style={{ color: "#fff" }}>{t("footer.helpTrust")}</h3><ul>
            <li><Link href="/help">{t("footer.help")}</Link></li>
            <li><Link href="/safety">{t("footer.safety")}</Link></li>
            <li><Link href="/about">{t("footer.about")}</Link></li>
            <li><Link href="/contact">{t("footer.contact")}</Link></li>
            <li><Link href="/dashboard/support">{t("footer.support")}</Link></li>
          </ul></div>
          <div><h3 style={{ color: "#fff" }}>{t("footer.policies")}</h3><ul>
            <li><Link href="/privacy">{t("footer.privacy")}</Link></li>
            <li><Link href="/terms">{t("footer.terms")}</Link></li>
            <li><Link href="/refunds">{t("footer.refunds")}</Link></li>
            <li><Link href="/grievance">{t("footer.grievance")}</Link></li>
          </ul></div>
        </div>
        <p className="small" style={{ marginTop: 24, borderTop: "1px solid var(--navy-700)", paddingTop: 12 }}>
          © {new Date().getFullYear()} {BRAND.name}. {t("footer.disclaimer")}
        </p>
      </div>
    </footer>
  );
}
