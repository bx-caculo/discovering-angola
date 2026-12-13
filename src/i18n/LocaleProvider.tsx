"use client";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { dictionary, type Dictionary } from "./dictionary";
import type { Locale } from "@/lib/media";

interface Ctx { locale: Locale; t: Dictionary; setLocale: (l: Locale) => void }
const LocaleContext = createContext<Ctx | null>(null);
const KEY = "da-locale";

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("pt");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved === "pt" || saved === "en") setLocaleState(saved);
      else if (navigator.language.toLowerCase().startsWith("en")) setLocaleState("en");
    } catch { /* storage unavailable: keep default */ }
  }, []);

  useEffect(() => { document.documentElement.lang = locale; }, [locale]);

  const value = useMemo<Ctx>(() => ({
    locale, t: dictionary[locale] as Dictionary,
    setLocale: (l) => { setLocaleState(l); try { localStorage.setItem(KEY, l); } catch { /* ignore */ } },
  }), [locale]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const c = useContext(LocaleContext);
  if (!c) throw new Error("useLocale must be used inside <LocaleProvider>");
  return c;
}
