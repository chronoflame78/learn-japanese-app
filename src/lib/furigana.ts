/** A run of text, with its reading when it carries furigana. */
export interface FuriganaSegment {
  text: string;
  reading?: string;
}

const MARKUP = /\{([^{}|]+)\|([^{}|]+)\}/gu;

/** "{日本|にほん}語" style markup → segments. Text outside braces is kept as is. */
export function parseFurigana(source: string): FuriganaSegment[] {
  const segments: FuriganaSegment[] = [];
  let last = 0;
  for (const match of source.matchAll(MARKUP)) {
    const at = match.index;
    if (at > last) segments.push({ text: source.slice(last, at) });
    segments.push({ text: match[1] ?? "", reading: match[2] ?? "" });
    last = at + match[0].length;
  }
  if (last < source.length) segments.push({ text: source.slice(last) });
  return segments;
}

/** The sentence as normally written, without readings: "{日本|にほん}語" → "日本語". */
export function stripFurigana(source: string): string {
  return source.replace(MARKUP, "$1");
}

/** The sentence in kana only (readings in place of kanji), e.g. for speech. */
export function furiganaReading(source: string): string {
  return source.replace(MARKUP, "$2");
}

/** True when braces and bars appear only as complete `{text|reading}` pairs. */
export function isWellFormedFurigana(source: string): boolean {
  return !/[{}|]/u.test(source.replace(MARKUP, ""));
}
