import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { t, type Key, type Lang } from "./i18n";

// Text alignment is never set on a Text: React Native resolves textAlign
// "left"/"right" against the paragraph direction, so on an RTL paragraph an
// explicit "right" renders left. The paragraph direction comes from the
// `direction` style on the root container, which follows the chosen language.
// Leave Text unaligned and it always starts on the reading side.

type Ctx = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: Key, vars?: Record<string, string | number>) => string;
  rtl: boolean;
  // Layout direction is set once on the root container, so rows, flex-start and
  // text alignment mirror for the whole tree the moment the language changes,
  // with no restart.
  dir: "rtl" | "ltr";
  row: "row" | "row-reverse";
  // TextInput only: Android maps textAlign to a physical Gravity, so inputs need
  // it spelled out. Text should never set textAlign, see the comment below.
  inputAlign: "left" | "right";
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
      dir: rtl ? "rtl" : "ltr",
      row: "row",
      inputAlign: rtl ? "right" : "left",
      align: "flex-start",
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
