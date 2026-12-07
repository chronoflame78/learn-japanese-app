import { READING_LEVELS, type ReadingLevel, type ReadingPassage, type ReadingToken } from "../types/reading";
import { KANA } from "./kana";

/** Punctuation allowed in passages, and how it is written in romaji. */
export const PUNCTUATION_ROMAJI: Readonly<Record<string, string>> = {
  "、": ",",
  "。": ".",
  "？": "?",
  "！": "!",
};

export function isPunctuation(token: ReadingToken): boolean {
  return token.kana in PUNCTUATION_ROMAJI;
}

function charsOf(items: { kana: string }[]): string[] {
  return items.flatMap((k) => [...k.kana]);
}

/** Every character a passage of `level` may contain (punctuation included). */
export function allowedChars(level: ReadingLevel): Set<string> {
  const hira1 = charsOf(KANA.hiragana.filter((k) => k.group === "basic" || k.group === "dakuten"));
  const hiraAll = [...charsOf(KANA.hiragana), "っ"];
  const kataAll = [...charsOf(KANA.katakana), "ッ", "ー"];
  const byLevel: Record<ReadingLevel, string[]> = {
    "hiragana-1": hira1,
    "hiragana-2": hiraAll,
    katakana: kataAll,
    mixed: [...hiraAll, ...kataAll],
  };
  return new Set([...byLevel[level], ...Object.keys(PUNCTUATION_ROMAJI)]);
}

/** Romaji of a whole sentence: words separated by spaces, punctuation attached, first letter capitalised. */
export function sentenceRomaji(tokens: readonly ReadingToken[]): string {
  let text = "";
  for (const token of tokens) {
    if (isPunctuation(token)) text += token.romaji;
    else text += (text ? " " : "") + token.romaji;
  }
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Kana text of a sentence, with or without spaces between words. */
export function sentenceKana(tokens: readonly ReadingToken[], spacing: boolean): string {
  let text = "";
  for (const token of tokens) {
    if (spacing && text && !isPunctuation(token)) text += " ";
    text += token.kana;
  }
  return text;
}

/** Passages in display order: by level, then data order. */
export function sortPassages(passages: readonly ReadingPassage[]): ReadingPassage[] {
  return READING_LEVELS.flatMap((level) => passages.filter((p) => p.level === level));
}

/** The passage after `id` in display order, or null for the last one. */
export function nextPassage(passages: readonly ReadingPassage[], id: string): ReadingPassage | null {
  const index = passages.findIndex((p) => p.id === id);
  return index >= 0 ? (passages[index + 1] ?? null) : null;
}

export function countRead(passages: readonly ReadingPassage[], read: Readonly<Record<string, number>>): number {
  return passages.filter((p) => p.id in read).length;
}

let pending: Promise<ReadingPassage[]> | null = null;

/** Loads the passages once, as a separate chunk. */
export function loadPassages(): Promise<ReadingPassage[]> {
  pending ??= import("../data/reading/index").then((m) => sortPassages(m.PASSAGES));
  pending.catch(() => {
    pending = null;
  });
  return pending;
}
