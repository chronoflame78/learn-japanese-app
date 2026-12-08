import { KANA } from "./kana";

// Kana → Hepburn romaji, built from the kana chart data so the spelling always
// matches what the kana pages teach (し = shi, ぢ = ji…). Long vowels use macrons
// (こう = kō, きゅう = kyū, コー = kō), like the reading passages.

const TABLE: ReadonlyMap<string, string> = new Map(
  [...KANA.hiragana, ...KANA.katakana].map((k) => [k.kana, k.romaji] as const),
);

const SMALL_TSU = new Set(["っ", "ッ"]);
const N = new Set(["ん", "ン"]);
const LONG_MARK = "ー";
const MACRON: Readonly<Record<string, string>> = { a: "ā", i: "ī", u: "ū", e: "ē", o: "ō" };

/** Lengthens the last vowel: "ko" → "kō". */
function lengthen(text: string): string {
  const last = text.slice(-1);
  const long = MACRON[last];
  return long ? text.slice(0, -1) + long : text;
}

/**
 * Romaji of a kana string. A "." (okurigana boundary in kanji readings) is kept
 * as a boundary: long vowels are not merged across it, but a small tsu before it
 * still doubles the next consonant (みっ.つ → mit.tsu). A small tsu at the very
 * end, as in the on'yomi ジッ, becomes an apostrophe (ji').
 */
export function kanaToRomaji(kana: string): string {
  const chars = [...kana];
  let out = "";
  // Where a pending small tsu sits in `out`; its consonant is inserted there.
  let geminateAt: number | null = null;
  let lastSyllable = "";

  for (let i = 0; i < chars.length; i++) {
    const c = chars[i] ?? "";
    const pair = c + (chars[i + 1] ?? "");

    if (c === ".") {
      out += ".";
      lastSyllable = "";
      continue;
    }
    if (SMALL_TSU.has(c)) {
      geminateAt = out.length;
      continue;
    }
    if (c === LONG_MARK) {
      out = lengthen(out);
      continue;
    }

    let romaji: string;
    if (chars[i + 1] && TABLE.has(pair)) {
      romaji = TABLE.get(pair) ?? pair;
      i++;
    } else {
      romaji = TABLE.get(c) ?? c;
    }

    if (N.has(c)) {
      const next = chars[i + 1];
      const nextRomaji = next ? (TABLE.get(next) ?? "") : "";
      if (/^[aiueoy]/.test(nextRomaji)) romaji = "n'";
    }

    // Long vowels inside one segment: おう/こう/こお → ō, ゆう/くう → ū.
    if (romaji === "u" && /[ou]$/.test(lastSyllable) && geminateAt === null) {
      out = lengthen(out);
      lastSyllable = "";
      continue;
    }
    if (romaji === "o" && /o$/.test(lastSyllable) && geminateAt === null) {
      out = lengthen(out);
      lastSyllable = "";
      continue;
    }

    if (geminateAt !== null) {
      const consonant = romaji.startsWith("ch") ? "t" : romaji.charAt(0);
      out = out.slice(0, geminateAt) + consonant + out.slice(geminateAt);
      geminateAt = null;
    }
    out += romaji;
    lastSyllable = romaji;
  }

  if (geminateAt !== null) out += "'";
  return out;
}
