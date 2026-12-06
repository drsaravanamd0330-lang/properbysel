"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { MessageKey } from "@pbs/i18n";
import { useT } from "@/components/I18n";
const LINKS: [string, MessageKey][] = [["/dashboard", "dash.listings"], ["/dashboard/inbox", "dash.inbox"], ["/dashboard/enquiries", "dash.enquiries"], ["/dashboard/favourites", "dash.favourites"], ["/dashboard/saved-searches", "dash.savedSearches"], ["/dashboard/notifications", "dash.notifications"], ["/dashboard/notification-settings", "dash.notificationSettings"], ["/dashboard/orders", "dash.orders"], ["/dashboard/support", "dash.support"], ["/dashboard/profile", "dash.profile"], ["/dashboard/security", "dash.security"]];
export function DashNav() {
  const p = usePathname();
  const t = useT();
  return <nav className="dash-nav card card-pad" aria-label="Account">{LINKS.map(([href, key]) => <Link key={href} href={href} aria-current={p === href || (href !== "/dashboard" && p.startsWith(href + "/")) ? "page" : undefined}>{t(key)}</Link>)}<Link href="/post-property" className="btn btn-primary btn-sm" style={{ marginTop: 10, color: "#fff" }}>{t("nav.postProperty")}</Link><button className="btn btn-ghost btn-sm" style={{ marginTop: 8, width: "100%" }} onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); window.location.href = "/"; }}>{t("dash.logout")}</button></nav>;
}
