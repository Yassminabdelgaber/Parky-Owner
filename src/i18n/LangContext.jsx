import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import ar from "./ar.js";
import en from "./en.js";

const dictionaries = { ar, en };
const STORAGE_KEY = "parky-lang";

const LangContext = createContext(null);

function initialLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "ar" || saved === "en") return saved;
  } catch {
  
  }
  return "ar";
}

export function LangProvider({ children }) {
  const [lang, setLang] = useState(initialLang);
  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = dictionaries[lang].meta.title;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
   
    }
  }, [lang]);

  const toggle = useCallback(() => setLang((l) => (l === "ar" ? "en" : "ar")), []);

  const value = useMemo(
    () => ({ lang, setLang, toggle, t: dictionaries[lang], isRTL: lang === "ar" }),
    [lang, toggle]
  );

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}
export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used inside <LangProvider>");
  return ctx;
}
