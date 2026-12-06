import type { Locale } from "../types/i18n";
import { LESSON_COUNT, type Kanji, type KanjiSelection, type KanjiSourceFilter } from "../types/kanji";
import type { ChoiceOptions } from "./quiz";

export interface KanjiIndex {
  all: Kanji[];
  byChar: Map<string, Kanji>;
  /** Lessons that have at least one kanji (book or vocabulary). */
  lessons: Set<number>;
}

export function firstLesson(k: Kanji): number {
  return Math.min(k.sources.book ?? Infinity, k.sources.vocab ?? Infinity);
}

export function buildIndex(files: Record<string, Kanji[]>): KanjiIndex {
  const all = Object.keys(files)
    .sort()
    .flatMap((path) => files[path] ?? []);
  const lessons = new Set<number>();
  for (const k of all) {
    if (k.sources.book) lessons.add(k.sources.book);
    if (k.sources.vocab) lessons.add(k.sources.vocab);
  }
  return { all, byChar: new Map(all.map((k) => [k.kanji, k])), lessons };
}

let pending: Promise<KanjiIndex> | null = null;

/** Loads every kanji file once, as a separate chunk (kept out of the initial bundle). */
export function loadKanji(): Promise<KanjiIndex> {
  pending ??= import("../data/kanji/index").then((m) => buildIndex(m.KANJI_FILES));
  pending.catch(() => {
    pending = null;
  });
  return pending;
}

export function inLesson(k: Kanji, lesson: number, source: KanjiSourceFilter): boolean {
  const book = k.sources.book === lesson;
  const vocab = k.sources.vocab === lesson;
  return source === "book" ? book : source === "vocab" ? vocab : book || vocab;
}

/** Kanji of one lesson, ordered: kanji-book first, then vocabulary, each in data order. */
export function kanjiForLesson(index: KanjiIndex, lesson: number, source: KanjiSourceFilter = "both"): Kanji[] {
  const items = index.all.filter((k) => inLesson(k, lesson, source));
  return [...items.filter((k) => k.sources.book === lesson), ...items.filter((k) => k.sources.book !== lesson)];
}

export function itemsForKanjiSelection(
  index: KanjiIndex,
  selection: KanjiSelection,
): { items: Kanji[]; usedFallback: boolean } {
  const lessons = selection.lessons.filter((n) => index.lessons.has(n));
  const seen = new Set<string>();
  const items = lessons
    .flatMap((n) => kanjiForLesson(index, n, selection.source))
    .filter((k) => !seen.has(k.id) && seen.add(k.id));
  if (items.length > 0) return { items, usedFallback: false };
  const first = Math.min(...index.lessons);
  return { items: Number.isFinite(first) ? kanjiForLesson(index, first) : [], usedFallback: true };
}

/** "た.べる" → { stem: "た", okurigana: "べる" }. */
export function splitOkurigana(reading: string): { stem: string; okurigana: string } {
  const [stem = "", okurigana = ""] = reading.split(".");
  return { stem, okurigana };
}

/** Reading as written in a word: "た.べる" → "たべる". */
export function plainReading(reading: string): string {
  return reading.replace(".", "");
}

// ---- Quiz ------------------------------------------------------------------

export const KANJI_QUIZ_MODES = ["meaning", "kanji", "reading", "hanviet"] as const;
export type KanjiQuizMode = (typeof KANJI_QUIZ_MODES)[number];

/** Hán Việt mode exists only in the Vietnamese interface. */
export function availableKanjiModes(locale: Locale): KanjiQuizMode[] {
  return KANJI_QUIZ_MODES.filter((m) => m !== "hanviet" || locale === "vi");
}

export function parseKanjiQuizMode(value: string | null, locale: Locale): KanjiQuizMode {
  return (availableKanjiModes(locale) as readonly string[]).includes(value ?? "")
    ? (value as KanjiQuizMode)
    : "meaning";
}

/** The example word used for the "reading" mode. */
export function quizWord(k: Kanji) {
  return k.examples[0];
}

export function kanjiChoices(mode: KanjiQuizMode, locale: Locale): ChoiceOptions<Kanji> {
  const answer: Record<KanjiQuizMode, (k: Kanji) => string> = {
    meaning: (k) => k.meaning[locale],
    kanji: (k) => k.meaning[locale],
    reading: (k) => quizWord(k)?.reading ?? k.id,
    hanviet: (k) => k.hanViet.join(", "),
  };
  return {
    distinct: [answer[mode], (k) => k.kanji],
    group: (k) => String(firstLesson(k)),
  };
}

// ---- Routes -----------------------------------------------------------------

export function kanjiPath(k: Kanji): string {
  return `/kanji/k/${encodeURIComponent(k.kanji)}`;
}

/** "3" → 3; anything not an integer 1–50 → null. */
export function parseLesson(value: string | undefined): number | null {
  if (!value || !/^\d{1,2}$/.test(value)) return null;
  const n = Number(value);
  return n >= 1 && n <= LESSON_COUNT ? n : null;
}
