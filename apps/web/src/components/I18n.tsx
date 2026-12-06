"use client";
import { createContext, useContext } from "react";
import { useRouter } from "next/navigation";
import { LOCALES, LOCALE_NAME, translator, type Locale } from "@pbs/i18n";

const Ctx = createContext<Locale>("en");
export function I18nProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) { return <Ctx.Provider value={locale}>{children}</Ctx.Provider>; }
export function useLocale() { return useContext(Ctx); }
export function useT() { return translator(useContext(Ctx)); }

export function LanguageSwitcher() {
  const locale = useLocale();
  const t = useT();
  const router = useRouter();
  return (
    <label className="lang-switch small">
      <span className="sr-only">{t("lang.label")}</span>
      <select aria-label={t("lang.label")} value={locale} onChange={async (e) => {
        document.cookie = `pbs_locale=${e.target.value}; path=/; max-age=${365 * 86400}; samesite=lax`;
        // Remember the choice on the account too when signed in (ignored when signed out).
        fetch("/api/proxy/v1/me/locale", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ locale: e.target.value }) }).catch(() => undefined);
        router.refresh();
      }}>
        {LOCALES.map((l) => <option key={l} value={l}>{LOCALE_NAME[l]}</option>)}
      </select>
    </label>
  );
}
