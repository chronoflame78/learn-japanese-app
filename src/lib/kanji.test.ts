import type { Kanji } from "../types/kanji";
import {
  availableKanjiModes,
  buildIndex,
  itemsForKanjiSelection,
  kanjiChoices,
  kanjiForLesson,
  parseKanjiQuizMode,
  plainReading,
  splitOkurigana,
} from "./kanji";
import { makeChoices } from "./quiz";
import { createRng } from "./shuffle";

const make = (kanji: string, sources: Kanji["sources"], en = kanji): Kanji => ({
  id: `kanji-${kanji}`,
  kanji,
  sources,
  meaning: { en, vi: en },
  onyomi: [],
  kunyomi: [],
  hanViet: ["X"],
  strokeCount: 1,
  examples: [{ word: kanji, reading: "あ", meaning: { en, vi: en } }],
});

const index = buildIndex({
  "./lesson-01.json": [make("日", { vocab: 1, book: 2 }), make("私", { vocab: 1 })],
  "./lesson-02.json": [make("月", { book: 2 }), make("年", { vocab: 2 })],
});

describe("kanji helpers", () => {
  it("lists a lesson's kanji from both sources, kanji book first", () => {
    expect(kanjiForLesson(index, 2).map((k) => k.kanji)).toEqual(["日", "月", "年"]);
    expect(kanjiForLesson(index, 2, "book").map((k) => k.kanji)).toEqual(["日", "月"]);
    expect(kanjiForLesson(index, 2, "vocab").map((k) => k.kanji)).toEqual(["年"]);
    expect(kanjiForLesson(index, 1).map((k) => k.kanji)).toEqual(["日", "私"]);
  });

  it("selects kanji across lessons without duplicates", () => {
    const { items } = itemsForKanjiSelection(index, { lessons: [1, 2], source: "both" });
    expect(items.map((k) => k.kanji)).toEqual(["日", "私", "月", "年"]);
  });

  it("falls back to the first lesson when the selection is empty", () => {
    const result = itemsForKanjiSelection(index, { lessons: [9], source: "both" });
    expect(result.usedFallback).toBe(true);
    expect(result.items.map((k) => k.kanji)).toEqual(["日", "私"]);
  });

  it("splits okurigana", () => {
    expect(splitOkurigana("た.べる")).toEqual({ stem: "た", okurigana: "べる" });
    expect(splitOkurigana("ひ")).toEqual({ stem: "ひ", okurigana: "" });
    expect(plainReading("た.べる")).toBe("たべる");
  });

  it("offers the Hán Việt mode only in Vietnamese", () => {
    expect(availableKanjiModes("en")).not.toContain("hanviet");
    expect(availableKanjiModes("vi")).toContain("hanviet");
    expect(parseKanjiQuizMode("hanviet", "en")).toBe("meaning");
    expect(parseKanjiQuizMode("hanviet", "vi")).toBe("hanviet");
    expect(parseKanjiQuizMode(null, "vi")).toBe("meaning");
  });

  it("never offers two options with the same meaning", () => {
    const items = [make("一", { book: 1 }, "one"), make("壱", { book: 1 }, "one"), ...index.all];
    for (let seed = 1; seed < 30; seed++) {
      const choices = makeChoices(items[0] as Kanji, items, createRng(seed), kanjiChoices("meaning", "en"));
      expect(new Set(choices.map((c) => c.meaning.en)).size).toBe(choices.length);
      expect(choices).toHaveLength(4);
    }
  });
});
