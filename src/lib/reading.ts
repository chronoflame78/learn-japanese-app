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

/** One kanji (incl. the repeat mark 々). */
export const KANJI_RE = /[\p{Script=Han}々]/u;

/** True if any word of the passage has a kanji spelling. */
export function hasWritten(passage: ReadingPassage): boolean {
  return passage.sentences.some((s) => s.tokens.some((t) => t.written !== undefined));
}

/**
 * Whether `written`'s kana parts agree with `kana`: each run of kanji may stand for
 * one or more kana, everything else must match exactly ("飲みました" ~ "のみました").
 */
export function okuriganaMatches(written: string, kana: string): boolean {
  const pattern = [...written]
    .map((ch) => (KANJI_RE.test(ch) ? "K" : ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")))
    .join("")
    .replace(/K+/g, ".+");
  return new RegExp(`^${pattern}$`, "u").test(kana);
}

export interface FuriganaPart {
  text: string;
  /** Kana reading for a run of kanji; absent for kana parts. */
  reading?: string;
}

/**
 * Splits a kanji spelling so furigana sits only over the kanji:
 * ("行きました", "いきました") → [{ 行, い }, { きました }]. Falls back to one part
 * over the whole word if the kana can't be aligned.
 */
export function furiganaParts(written: string, kana: string): FuriganaPart[] {
  const runs = written.match(/[\p{Script=Han}々]+|[^\p{Script=Han}々]+/gu) ?? [];
  const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = runs.map((r) => (KANJI_RE.test(r) ? "(.+?)" : escape(r))).join("");
  const match = new RegExp(`^${pattern}$`, "u").exec(kana);
  if (!match) return [{ text: written, reading: kana }];
  let group = 1;
  return runs.map((text) => (KANJI_RE.test(text) ? { text, reading: match[group++] ?? "" } : { text }));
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
