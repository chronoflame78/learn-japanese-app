import type { Locale } from "../types/i18n";
import en from "./en.json";
import vi from "./vi.json";

export type MessageKey = keyof typeof en;

export const messages: Record<Locale, Record<MessageKey, string>> = { en, vi };

export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  vi: "Tiếng Việt",
};
