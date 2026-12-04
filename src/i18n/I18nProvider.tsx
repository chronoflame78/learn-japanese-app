import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Locale } from "../types/i18n";
import { getState, updateState } from "../lib/storage";
import { I18nContext, type I18nValue, type Translate } from "./I18nContext";
import { detectLocale } from "./detectLocale";
import { messages } from "./messages";

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(
    () => getState().settings.locale ?? detectLocale(navigator.language),
  );

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    updateState((state) => ({ ...state, settings: { ...state.settings, locale: next } }));
  }, []);

  const t = useCallback<Translate>(
    (key, params) => {
      const text = messages[locale][key];
      if (!params) return text;
      return text.replace(/\{(\w+)\}/g, (match, name: string) =>
        name in params ? String(params[name]) : match,
      );
    },
    [locale],
  );

  const value = useMemo<I18nValue>(() => ({ locale, setLocale, t }), [locale, setLocale, t]);

  return <I18nContext value={value}>{children}</I18nContext>;
}
