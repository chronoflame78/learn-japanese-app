import { createContext } from "react";
import type { Locale } from "../types/i18n";
import type { MessageKey } from "./messages";

export type Translate = (key: MessageKey, params?: Record<string, string | number>) => string;

export interface I18nValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: Translate;
}

export const I18nContext = createContext<I18nValue | null>(null);
