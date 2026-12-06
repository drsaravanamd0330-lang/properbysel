import { cookies } from "next/headers";
import { toLocale, translator, type Locale } from "@pbs/i18n";

export const LOCALE_COOKIE = "pbs_locale";
export async function getLocale(): Promise<Locale> { return toLocale((await cookies()).get(LOCALE_COOKIE)?.value); }
export async function getT() { return translator(await getLocale()); }
