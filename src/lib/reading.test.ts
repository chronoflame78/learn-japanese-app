import type { ReadingPassage, ReadingToken } from "../types/reading";
import { allowedChars, countRead, nextPassage, sentenceKana, sentenceRomaji, sortPassages } from "./reading";

const tokens: ReadingToken[] = [
  { kana: "きのう", romaji: "kinō" },
  { kana: "、", romaji: "," },
  { kana: "わたし", romaji: "watashi" },
  { kana: "は", romaji: "wa" },
  { kana: "いきました", romaji: "ikimashita" },
  { kana: "。", romaji: "." },
];

const passage = (id: string, level: ReadingPassage["level"]): ReadingPassage => ({
  id,
  level,
  title: { en: id, vi: id },
  sentences: [],
});

describe("reading helpers", () => {
  it("joins sentence romaji with spaces, attached punctuation and a capital", () => {
    expect(sentenceRomaji(tokens)).toBe("Kinō, watashi wa ikimashita.");
  });

  it("joins kana with or without spaces, never before punctuation", () => {
    expect(sentenceKana(tokens, true)).toBe("きのう、 わたし は いきました。");
    expect(sentenceKana(tokens, false)).toBe("きのう、わたしはいきました。");
  });

  it("allows katakana only from the katakana level up", () => {
    expect(allowedChars("hiragana-2").has("ア")).toBe(false);
    expect(allowedChars("katakana").has("あ")).toBe(false);
    expect(allowedChars("mixed").has("ア")).toBe(true);
    expect(allowedChars("mixed").has("っ")).toBe(true);
    expect(allowedChars("katakana").has("ー")).toBe(true);
  });

  it("sorts by level and finds the next passage", () => {
    const sorted = sortPassages([passage("m", "mixed"), passage("h1", "hiragana-1"), passage("k", "katakana")]);
    expect(sorted.map((p) => p.id)).toEqual(["h1", "k", "m"]);
    expect(nextPassage(sorted, "h1")?.id).toBe("k");
    expect(nextPassage(sorted, "m")).toBeNull();
    expect(nextPassage(sorted, "nope")).toBeNull();
  });

  it("counts only read marks of existing passages", () => {
    expect(countRead([passage("a", "mixed"), passage("b", "mixed")], { a: 1, gone: 2 })).toBe(1);
  });
});
