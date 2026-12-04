export const LOCALES = ["en", "vi"] as const;

export type Locale = (typeof LOCALES)[number];

/** Learner-facing text in content data. Both locales are required and non-empty. */
export type LocalizedText = Record<Locale, string>;

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}
