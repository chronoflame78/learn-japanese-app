import { KANA } from "./kana";
import { KANA_CHOICES, buildQuestions, checkTypedAnswer, makeChoices, parseQuizMode } from "./quiz";
import { createRng } from "./shuffle";

const hira = KANA.hiragana;
const find = (id: string) => {
  const item = hira.find((k) => k.id === id);
  if (!item) throw new Error(id);
  return item;
};

describe("quiz", () => {
  it("builds 20 questions from a large pool, all distinct", () => {
    const questions = buildQuestions(hira, hira, {}, createRng(1), KANA_CHOICES);
    expect(questions).toHaveLength(20);
    expect(new Set(questions.map((q) => q.item.id)).size).toBe(20);
  });

  it("uses every item once when the pool is small", () => {
    const pool = hira.filter((k) => k.row === "k" && k.group === "basic");
    const questions = buildQuestions(pool, hira, {}, createRng(2), null);
    expect(questions.map((q) => q.item.id).sort()).toEqual(pool.map((k) => k.id).sort());
    expect(questions.every((q) => q.choices.length === 0)).toBe(true);
  });

  it("makes 4 choices with distinct romaji, including the answer", () => {
    for (let seed = 1; seed < 50; seed++) {
      const item = find("hira-ji");
      const choices = makeChoices(item, hira, createRng(seed), KANA_CHOICES);
      expect(choices).toHaveLength(4);
      expect(choices).toContain(item);
      expect(new Set(choices.map((c) => c.romaji)).size).toBe(4);
      // ぢ is also read "ji" and must never appear as a distractor for じ.
      expect(choices.map((c) => c.id)).not.toContain("hira-di");
    }
  });

  it("prefers distractors from the same group", () => {
    const choices = makeChoices(find("hira-kya"), hira, createRng(3), KANA_CHOICES);
    expect(choices.every((c) => c.group === "yoon")).toBe(true);
  });

  it("accepts alternative romaji, ignores case and spaces", () => {
    expect(checkTypedAnswer(find("hira-shi"), "shi")).toBe(true);
    expect(checkTypedAnswer(find("hira-shi"), " SI ")).toBe(true);
    expect(checkTypedAnswer(find("hira-shi"), "s")).toBe(false);
    expect(checkTypedAnswer(find("hira-shi"), "")).toBe(false);
  });

  it("falls back to choice-romaji for an unknown mode", () => {
    expect(parseQuizMode("typing")).toBe("typing");
    expect(parseQuizMode("bogus")).toBe("choice-romaji");
    expect(parseQuizMode(null)).toBe("choice-romaji");
  });
});
