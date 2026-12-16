import type { GrammarPoint, JlptLevel } from "../types/grammar";
import {
  buildBlankQuestions,
  fillBlank,
  grammarPath,
  groupByLesson,
  idFromSlug,
  itemsForGrammarSelection,
  lessonsOf,
  levelOfId,
  orderedPoints,
  parseGrammarQuizMode,
  parseLevel,
} from "./grammar";
import { createRng } from "./shuffle";

const make = (slug: string, level: JlptLevel, mnnLesson?: number): GrammarPoint => ({
  id: `grammar-${slug}`,
  level,
  ...(mnnLesson === undefined ? {} : { mnnLesson }),
  pattern: slug,
  meaning: { en: slug, vi: slug },
  connection: { en: "x", vi: "x" },
  explanation: { short: { en: "x", vi: "x" }, long: { en: "x", vi: "x" } },
  examples: [{ ja: "あ", meaning: { en: "a", vi: "a" } }],
  questions: [{ ja: "＿＿です", answer: "あ", distractors: ["い", "う", "え"], meaning: { en: "a", vi: "a" } }],
});

const n5 = [make("b", "n5", 3), make("a", "n5", 1), make("extra", "n5"), make("c", "n5", 3)];
const n3 = [make("x", "n3"), make("y", "n3")];

describe("grouping", () => {
  it("groups N5/N4 points by lesson, with the rest last", () => {
    expect(groupByLesson(n5).map((g) => [g.lesson, g.points.map((p) => p.pattern)])).toEqual([
      [1, ["a"]],
      [3, ["b", "c"]],
      [null, ["extra"]],
    ]);
  });

  it("orders by lesson only for N5/N4", () => {
    expect(orderedPoints("n5", n5).map((p) => p.pattern)).toEqual(["a", "b", "c", "extra"]);
    expect(orderedPoints("n3", n3).map((p) => p.pattern)).toEqual(["x", "y"]);
  });

  it("lists the lessons present", () => {
    expect(lessonsOf(n5)).toEqual([1, 3]);
  });
});

describe("selection", () => {
  it("takes whole levels when no lessons are chosen", () => {
    const { items, usedFallback } = itemsForGrammarSelection({ n5, n3 }, { levels: ["n5", "n3"], lessons: [] });
    expect(items).toHaveLength(6);
    expect(usedFallback).toBe(false);
  });

  it("limits N5/N4 to the chosen lessons but keeps N3 whole", () => {
    const { items } = itemsForGrammarSelection({ n5, n3 }, { levels: ["n5", "n3"], lessons: [3] });
    expect(items.map((p) => p.pattern)).toEqual(["b", "c", "x", "y"]);
  });

  it("falls back to N5 when the selection is empty", () => {
    const result = itemsForGrammarSelection({ n5 }, { levels: ["n5"], lessons: [40] });
    expect(result.usedFallback).toBe(true);
    expect(result.items).toHaveLength(4);
  });
});

describe("blank quiz", () => {
  it("builds one question per point with the answer among four options", () => {
    const questions = buildBlankQuestions(n5, {}, createRng(1), 3);
    expect(questions).toHaveLength(3);
    for (const q of questions) {
      expect(q.options).toHaveLength(4);
      expect(q.options).toContain(q.question.answer);
    }
    expect(new Set(questions.map((q) => q.point.id)).size).toBe(3);
  });

  it("fills the blank", () => {
    const question = n5[0]?.questions[0];
    expect(question && fillBlank(question)).toBe("あです");
  });

  it("parses the quiz mode", () => {
    expect(parseGrammarQuizMode("meaning")).toBe("meaning");
    expect(parseGrammarQuizMode("nope")).toBe("blank");
    expect(parseGrammarQuizMode(null)).toBe("blank");
  });
});

describe("routes", () => {
  it("maps points to slugs and back", () => {
    expect(grammarPath(make("te-mo", "n4"))).toBe("/grammar/p/te-mo");
    expect(idFromSlug("te-mo")).toBe("grammar-te-mo");
    expect(idFromSlug("Te Mo")).toBeNull();
    expect(idFromSlug(undefined)).toBeNull();
  });

  it("parses levels and finds a point's level", () => {
    expect(parseLevel("n3")).toBe("n3");
    expect(parseLevel("n6")).toBeNull();
    const summary = { n5: ["grammar-a"], n4: ["grammar-b"], n3: [], n2: [], n1: [] };
    expect(levelOfId(summary, "grammar-b")).toBe("n4");
    expect(levelOfId(summary, "grammar-z")).toBeNull();
  });
});
