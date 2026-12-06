import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

// Same palette as the website (apps/store globals.css): black and gold, dark by
// default with a light variant.
export type Theme = "dark" | "light";
export type Colors = {
  ink: string;
  surface: string;
  line: string;
  gold: string;
  goldSoft: string;
  cream: string;
  muted: string;
  media: string;
  ok: string;
  danger: string;
  logoOpacity: number;
};

const palettes: Record<Theme, Colors> = {
  dark: {
    ink: "#0b0b0d",
    surface: "#141416",
    line: "#26262a",
    gold: "#c3a04b",
    goldSoft: "#e3cd93",
    cream: "#f4f0e6",
    muted: "#9a968c",
    media: "#1b1b1e",
    ok: "#34d399",
    danger: "#f87171",
    logoOpacity: 0.16,
  },
  light: {
    ink: "#f8f5ed",
    surface: "#ffffff",
    line: "#e2dbc9",
    gold: "#8a6a20",
    goldSoft: "#6d5314",
    cream: "#1b1a17",
    muted: "#6b665a",
    media: "#efeade",
    ok: "#1c7a4a",
    danger: "#b3261e",
    logoOpacity: 0.3,
  },
};

type Ctx = { theme: Theme; colors: Colors; toggle: () => void; ready: boolean };
const ThemeContext = createContext<Ctx | null>(null);
const KEY = "az-theme";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((stored) => {
        if (stored === "dark" || stored === "light") setTheme(stored);
      })
      .catch(() => undefined)
      .finally(() => setReady(true));
  }, []);

  const toggle = useCallback(() => {
    setTheme((current) => {
      const next: Theme = current === "dark" ? "light" : "dark";
      AsyncStorage.setItem(KEY, next).catch(() => undefined);
      return next;
    });
  }, []);

  const value = useMemo<Ctx>(() => ({ theme, colors: palettes[theme], toggle, ready }), [theme, toggle, ready]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme outside ThemeProvider");
  return context;
}
