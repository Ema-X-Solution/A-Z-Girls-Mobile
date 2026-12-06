import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { t, type Key, type Lang } from "./i18n";

type Ctx = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: Key, vars?: Record<string, string | number>) => string;
  rtl: boolean;
  // Mirrored layout helpers: the app flips rows and text alignment by hand, which
  // keeps the choice instant instead of forcing a native restart.
  row: "row" | "row-reverse";
  text: "left" | "right";
  align: "flex-start" | "flex-end";
  ready: boolean;
};

const LangContext = createContext<Ctx | null>(null);
const KEY = "az-lang";

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setState] = useState<Lang>("ar");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((stored) => {
        if (stored === "ar" || stored === "en") setState(stored);
      })
      .catch(() => undefined)
      .finally(() => setReady(true));
  }, []);

  const setLang = useCallback((next: Lang) => {
    setState(next);
    AsyncStorage.setItem(KEY, next).catch(() => undefined);
  }, []);

  const value = useMemo<Ctx>(() => {
    const rtl = lang === "ar";
    return {
      lang,
      setLang,
      t: (key, vars) => t(lang, key, vars),
      rtl,
      row: rtl ? "row-reverse" : "row",
      text: rtl ? "right" : "left",
      align: rtl ? "flex-end" : "flex-start",
      ready,
    };
  }, [lang, setLang, ready]);

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  const context = useContext(LangContext);
  if (!context) throw new Error("useLang outside LangProvider");
  return context;
}
