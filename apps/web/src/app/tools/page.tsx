import type { Metadata } from "next";
import { Calculators } from "./Calculators";
import { getT } from "@/lib/i18n";
export const metadata: Metadata = { title: "EMI, area and rent calculators", description: "Free home loan EMI calculator, area unit converter (sq ft, sq m, acre, cent, ground, hectare) and rent affordability guide.", alternates: { canonical: "/tools" } };
export default async function ToolsPage() {
  const t = await getT();
  return <div className="container section"><h1>{t("tools.title")}</h1><Calculators /></div>;
}
