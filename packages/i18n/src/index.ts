import { en, type MessageKey } from "./en";
import { ta } from "./ta";
import { hi } from "./hi";

export type { MessageKey };
export const LOCALES = ["en", "ta", "hi"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_NAME: Record<Locale, string> = { en: "English", ta: "தமிழ்", hi: "हिन्दी" };
/** HTML lang attribute values. */
export const LOCALE_TAG: Record<Locale, string> = { en: "en-IN", ta: "ta-IN", hi: "hi-IN" };
/** Locales whose strings are machine-generated and await native-speaker review. Remove a locale once reviewed. */
export const MACHINE_TRANSLATED: readonly Locale[] = ["ta", "hi"];

const DICTS: Record<Locale, Partial<Record<MessageKey, string>>> = { en, ta, hi };

export const isLocale = (v: unknown): v is Locale => typeof v === "string" && (LOCALES as readonly string[]).includes(v);
export const toLocale = (v: unknown): Locale => (isLocale(v) ? v : DEFAULT_LOCALE);

/** Translate with {var} interpolation; falls back to English for missing keys. */
export function translate(locale: Locale, key: MessageKey, vars: Record<string, string | number> = {}): string {
  const s = DICTS[locale][key] ?? en[key];
  return s.replace(/\{(\w+)\}/g, (_, k: string) => (vars[k] === undefined ? `{${k}}` : String(vars[k])));
}

export function translator(locale: Locale) {
  return (key: MessageKey, vars?: Record<string, string | number>) => translate(locale, key, vars);
}

/** Keys still missing per locale, for the translation review checklist. */
export function missingKeys(locale: Locale): MessageKey[] {
  return (Object.keys(en) as MessageKey[]).filter((k) => !DICTS[locale][k]);
}
