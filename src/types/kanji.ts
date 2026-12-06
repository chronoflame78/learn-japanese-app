import type { LocalizedText } from "./i18n";

export const LESSON_COUNT = 50;

export interface KanjiExample {
  /** Word containing the kanji: "日本". */
  word: string;
  /** Reading in kana: "にほん". */
  reading: string;
  meaning: LocalizedText;
}

export interface Kanji {
  /** "kanji-日" — stable; saved progress uses it. */
  id: string;
  /** Exactly one character. */
  kanji: string;
  /** Minna no Nihongo lessons (1–50) where the kanji is taught (book) or first used (vocab). */
  sources: { book?: number; vocab?: number };
  meaning: LocalizedText;
  /** Katakana. */
  onyomi: string[];
  /** Hiragana; "." marks where okurigana begins: "た.べる". */
  kunyomi: string[];
  /** Sino-Vietnamese readings, upper case. Shown only in the Vietnamese interface. */
  hanViet: string[];
  strokeCount: number;
  /** 1–3 example words. */
  examples: KanjiExample[];
}

export const KANJI_SOURCES = ["both", "book", "vocab"] as const;
export type KanjiSourceFilter = (typeof KANJI_SOURCES)[number];

export interface KanjiSelection {
  lessons: number[];
  source: KanjiSourceFilter;
}
