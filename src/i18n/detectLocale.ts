import type { Locale } from "../types/i18n";

/** Vietnamese if the browser language is Vietnamese, otherwise English. */
export function detectLocale(language: string | undefined): Locale {
  return language?.toLowerCase().startsWith("vi") ? "vi" : "en";
}
