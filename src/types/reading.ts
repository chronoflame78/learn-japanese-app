import type { LocalizedText } from "./i18n";

/** In display order. Each level limits which characters a passage may use. */
export const READING_LEVELS = ["hiragana-1", "hiragana-2", "katakana", "mixed"] as const;
export type ReadingLevel = (typeof READING_LEVELS)[number];

export interface ReadingToken {
  /** A kana word or a punctuation mark: "わたし", "は", "。". */
  kana: string;
  /** Hand-written Hepburn romaji (macrons for long vowels): "watashi", "wa", "kōhī"; punctuation → ".", ",", "?", "!". */
  romaji: string;
}

export interface ReadingSentence {
  tokens: ReadingToken[];
  meaning: LocalizedText;
}

export interface ReadingPassage {
  /** "reading-hiragana-1-jikoshokai" — stable; read marks use it. */
  id: string;
  level: ReadingLevel;
  title: LocalizedText;
  sentences: ReadingSentence[];
}
