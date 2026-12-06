import { createContext, useContext, useEffect, useState } from "react";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import { toLocale, translator, type Locale } from "@pbs/i18n";
import { api } from "./api";

const KEY = "pbs_locale";
const read = () => (Platform.OS === "web" ? Promise.resolve(globalThis.localStorage?.getItem(KEY) ?? null) : SecureStore.getItemAsync(KEY));
const write = (v: string) => (Platform.OS === "web" ? Promise.resolve(globalThis.localStorage?.setItem(KEY, v)) : SecureStore.setItemAsync(KEY, v));

const Ctx = createContext<{ locale: Locale; setLocale: (l: Locale) => void }>({ locale: "en", setLocale: () => undefined });
export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setL] = useState<Locale>("en");
  useEffect(() => { read().then((v) => setL(toLocale(v))).catch(() => undefined); }, []);
  const setLocale = (l: Locale) => { setL(l); write(l).catch(() => undefined); api.raw("PUT", "/v1/me/locale", { locale: l }).catch(() => undefined); };
  return <Ctx.Provider value={{ locale, setLocale }}>{children}</Ctx.Provider>;
}
export const useLocale = () => useContext(Ctx);
export const useT = () => translator(useContext(Ctx).locale);
