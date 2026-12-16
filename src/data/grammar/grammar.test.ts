import { isWellFormedFurigana, parseFurigana } from "../../lib/furigana";
import { BLANK } from "../../lib/grammar";
import { LOCALES, type LocalizedText } from "../../types/i18n";
import { JLPT_LEVELS, MNN_LEVELS, type GrammarPoint, type JlptLevel } from "../../types/grammar";
import { LESSON_COUNT } from "../../types/kanji";
import summary from "./summary.json";

const files = import.meta.glob<GrammarPoint[]>("./n*.json", { eager: true, import: "default" });
const byLevel = Object.fromEntries(
  JLPT_LEVELS.map((level) => [level, files[`./${level}.json`] ?? []]),
) as Record<JlptLevel, GrammarPoint[]>;
const all = JLPT_LEVELS.flatMap((level) => byLevel[level]);
const ids = new Set(all.map((p) => p.id));

const KANJI = /[㐀-鿿々]/u;
const KANA_READING = /^[ぁ-ヿー]+$/u;

function expectText(text: LocalizedText | undefined, where: string) {
  for (const locale of LOCALES) {
    expect(typeof text?.[locale], `${where}.${locale}`).toBe("string");
    expect(text?.[locale].trim(), `${where}.${locale}`).not.toBe("");
  }
}

/** Furigana markup is well formed, readings are kana, and every kanji carries a reading. */
function expectJapanese(text: string, where: string) {
  expect(isWellFormedFurigana(text), `${where}: malformed furigana in ${text}`).toBe(true);
  for (const segment of parseFurigana(text)) {
    if (segment.reading === undefined) {
      expect(KANJI.test(segment.text), `${where}: kanji without furigana in "${segment.text}"`).toBe(false);
    } else {
      expect(segment.reading, `${where}: reading of ${segment.text}`).toMatch(KANA_READING);
      expect(KANJI.test(segment.text), `${where}: furigana on "${segment.text}" without kanji`).toBe(true);
    }
  }
}

describe("grammar data", () => {
  it("has a file for every level", () => {
    for (const level of JLPT_LEVELS) expect(files[`./${level}.json`], level).toBeDefined();
  });

  it("has unique, well-formed IDs", () => {
    expect(ids.size).toBe(all.length);
    for (const p of all) expect(p.id).toMatch(/^grammar-[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("summary.json is current (run `node scripts/grammar-summary.mjs`)", () => {
    for (const level of JLPT_LEVELS) expect(summary[level], level).toEqual(byLevel[level].map((p) => p.id));
  });

  it.each(JLPT_LEVELS)("%s: every entry is valid", (level) => {
    for (const p of byLevel[level]) {
      const at = p.id;
      expect(p.level, at).toBe(level);
      if (p.mnnLesson !== undefined) {
        expect(MNN_LEVELS, `${at}: mnnLesson only on N5/N4`).toContain(level);
        expect(Number.isInteger(p.mnnLesson) && p.mnnLesson >= 1 && p.mnnLesson <= LESSON_COUNT, at).toBe(true);
      }
      expect(p.pattern.trim(), at).not.toBe("");
      expect(isWellFormedFurigana(p.pattern), at).toBe(true);
      expectText(p.meaning, `${at}.meaning`);
      expectText(p.connection, `${at}.connection`);
      expectText(p.explanation?.short, `${at}.explanation.short`);
      expectText(p.explanation?.long, `${at}.explanation.long`);

      expect(p.examples.length, `${at}: examples`).toBeGreaterThanOrEqual(1);
      p.examples.forEach((e, i) => {
        expectJapanese(e.ja, `${at}.examples[${i}]`);
        expectText(e.meaning, `${at}.examples[${i}].meaning`);
      });

      expect(p.questions.length, `${at}: questions`).toBeGreaterThanOrEqual(1);
      p.questions.forEach((q, i) => {
        const where = `${at}.questions[${i}]`;
        expect(q.ja.split(BLANK).length - 1, `${where}: exactly one ${BLANK}`).toBe(1);
        expectJapanese(q.ja, where);
        expect(q.answer.trim(), where).not.toBe("");
        expect(q.distractors, where).toHaveLength(3);
        expect(new Set([q.answer, ...q.distractors]).size, `${where}: options must differ`).toBe(4);
        for (const option of [q.answer, ...q.distractors]) expect(option.trim(), where).not.toBe("");
        expectText(q.meaning, `${where}.meaning`);
      });

      for (const r of p.related ?? []) {
        expect(ids.has(r), `${at}: related ${r} does not exist`).toBe(true);
        expect(r, `${at}: related to itself`).not.toBe(at);
      }
    }
  });
});
