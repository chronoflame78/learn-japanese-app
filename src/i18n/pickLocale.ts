import type { Locale, LocalizedText } from "../types/i18n";

/** Returns the text for the given locale from a content `{ en, vi }` object. */
export function pickLocale(text: LocalizedText, locale: Locale): string {
  return text[locale];
}
