import type { ReadingPassage, ReadingToken } from "../types/reading";
import {
  allowedChars,
  countRead,
  furiganaParts,
  nextPassage,
  okuriganaMatches,
  sentenceKana,
  sentenceRomaji,
  sortPassages,
} from "./reading";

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

  it("checks that a kanji spelling agrees with its kana", () => {
    expect(okuriganaMatches("飲みました", "のみました")).toBe(true);
    expect(okuriganaMatches("子どもたち", "こどもたち")).toBe(true);
    expect(okuriganaMatches("時々", "ときどき")).toBe(true);
    expect(okuriganaMatches("飲みます", "のみました")).toBe(false);
    expect(okuriganaMatches("食べます", "べます")).toBe(false);
  });

  it("puts furigana only over the kanji", () => {
    expect(furiganaParts("行きました", "いきました")).toEqual([{ text: "行", reading: "い" }, { text: "きました" }]);
    expect(furiganaParts("使い方", "つかいかた")).toEqual([
      { text: "使", reading: "つか" },
      { text: "い" },
      { text: "方", reading: "かた" },
    ]);
    expect(furiganaParts("お客さん", "おきゃくさん")).toEqual([
      { text: "お" },
      { text: "客", reading: "きゃく" },
      { text: "さん" },
    ]);
    expect(furiganaParts("東京", "とうきょう")).toEqual([{ text: "東京", reading: "とうきょう" }]);
    expect(furiganaParts("飲みます", "のみました")).toEqual([{ text: "飲みます", reading: "のみました" }]);
  });

  it("counts only read marks of existing passages", () => {
    expect(countRead([passage("a", "mixed"), passage("b", "mixed")], { a: 1, gone: 2 })).toBe(1);
  });
});
