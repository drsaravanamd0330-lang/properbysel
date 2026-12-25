"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CirclePlus, Heart, House, Search, UserRound } from "lucide-react";
import { useT } from "./I18n";

const TABS = [["/", "nav.home", House], ["/search", "nav.search", Search], ["/dashboard/favourites", "nav.saved", Heart], ["/post-property", "nav.post", CirclePlus], ["/dashboard", "nav.profile", UserRound]] as const;

/** Phone-width navigation; the header menu covers wider screens. */
export function BottomNav() {
  const path = usePathname(), t = useT();
  const active = [...TABS].sort((a, b) => b[0].length - a[0].length).find(([href]) => path === href || (href !== "/" && path.startsWith(`${href}/`)))?.[0];
  return <nav className="bottom-nav" aria-label="Quick links">{TABS.map(([href, key, Icon]) => <Link key={href} href={href} aria-current={active === href ? "page" : undefined}><Icon size={22} aria-hidden />{t(key)}</Link>)}</nav>;
}
