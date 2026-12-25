import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/plus-jakarta-sans/wght.css";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { OfflineBanner } from "@/components/OfflineBanner";
import { BottomNav } from "@/components/BottomNav";
import { ServiceWorker } from "@/components/ServiceWorker";
import { BRAND, SITE_URL } from "@/lib/config";
import { getLocale } from "@/lib/i18n";
import { I18nProvider } from "@/components/I18n";
import { LOCALE_TAG, LOCALE_NAME, MACHINE_TRANSLATED, translate } from "@pbs/i18n";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${BRAND.name} – ${BRAND.positioning}`, template: `%s | ${BRAND.name}` },
  description: "Rent, buy or sell homes, land and commercial property. Post your property and connect with buyers and tenants.",
  openGraph: { siteName: BRAND.name, type: "website", locale: "en_IN" },
};
export const viewport: Viewport = { themeColor: "#0B2039", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={LOCALE_TAG[locale]}>
      <body>
        <I18nProvider locale={locale}>
        <a className="skip" href="#main">Skip to content</a>
        <Header />
        {MACHINE_TRANSLATED.includes(locale) && <div className="mt-notice small" role="note" lang={LOCALE_TAG[locale]}>{translate(locale, "lang.reviewNotice", { language: LOCALE_NAME[locale] })}</div>}
        <OfflineBanner />
        <main id="main">{children}</main>
        <Footer />
        <BottomNav />
        <ServiceWorker />
        </I18nProvider>
      </body>
    </html>
  );
}
