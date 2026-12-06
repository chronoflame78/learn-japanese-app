import { LESSON_COUNT } from "../../types/kanji";
import { KANJI_FILES } from "./index";

const files = Object.entries(KANJI_FILES);
const strokeFiles = import.meta.glob<{ strokes: string[]; labels: number[][] }>("/public/strokes/*.json", {
  eager: true,
  import: "default",
});
const all = files.flatMap(([, items]) => items);

const KATAKANA = /^[\u30A0-\u30FF]+$/u;
const HIRAGANA_OKURI = /^[\u3041-\u309F]+(\.[\u3041-\u309F]+)?$/u;
const KANA = /^[\u3041-\u30FF]+$/u;
const ONE_KANJI = /^[\u4E00-\u9FFF\u3005]$/u;
const HAN_VIET = /^[A-ZÀ-ỸĐ]+$/u;

describe("kanji data", () => {
  it("has lesson files only for lessons 1–50", () => {
    for (const [path] of files) {
      const n = Number(path.match(/lesson-(\d\d)\.json$/)?.[1]);
      expect(n, path).toBeGreaterThanOrEqual(1);
      expect(n, path).toBeLessThanOrEqual(LESSON_COUNT);
    }
    expect(files.length).toBeGreaterThan(0);
  });

  it("has unique kanji with matching IDs", () => {
    const chars = all.map((k) => k.kanji);
    expect(new Set(chars).size).toBe(chars.length);
    for (const k of all) {
      expect(k.kanji, k.id).toMatch(ONE_KANJI);
      expect(k.id).toBe(`kanji-${k.kanji}`);
    }
  });

  it.each(files)("%s: every entry lives in the file of its first lesson", (path, items) => {
    const n = Number(path.match(/lesson-(\d\d)\.json$/)?.[1]);
    for (const k of items) {
      const lessons = [k.sources.book, k.sources.vocab].filter((x): x is number => x !== undefined);
      expect(lessons.length, k.id).toBeGreaterThan(0);
      for (const l of lessons) {
        expect(Number.isInteger(l) && l >= 1 && l <= LESSON_COUNT, k.id).toBe(true);
      }
      expect(Math.min(...lessons), k.id).toBe(n);
    }
  });

  it("has meanings in both languages", () => {
    for (const k of all) {
      for (const text of [k.meaning, ...k.examples.map((e) => e.meaning)]) {
        expect(text.en.trim(), k.id).not.toBe("");
        expect(text.vi.trim(), k.id).not.toBe("");
      }
    }
  });

  it("has readings in the right script", () => {
    for (const k of all) {
      expect(k.onyomi.length + k.kunyomi.length, k.id).toBeGreaterThan(0);
      for (const r of k.onyomi) expect(r, k.id).toMatch(KATAKANA);
      for (const r of k.kunyomi) expect(r, k.id).toMatch(HIRAGANA_OKURI);
    }
  });

  it("has upper-case Hán Việt for every kanji", () => {
    for (const k of all) {
      expect(k.hanViet.length, k.id).toBeGreaterThan(0);
      for (const hv of k.hanViet) expect(hv, k.id).toMatch(HAN_VIET);
    }
  });

  it("has 1–3 examples that contain the kanji, with kana readings", () => {
    for (const k of all) {
      expect(k.examples.length, k.id).toBeGreaterThanOrEqual(1);
      expect(k.examples.length, k.id).toBeLessThanOrEqual(3);
      for (const e of k.examples) {
        expect(e.word, k.id).toContain(k.kanji);
        expect(e.reading, `${k.id} ${e.word}`).toMatch(KANA);
      }
    }
  });

  it("has stroke data matching the stroke count", () => {
    const mismatches: string[] = [];
    for (const k of all) {
      const hex = (k.kanji.codePointAt(0) ?? 0).toString(16).padStart(5, "0");
      const data = strokeFiles[`/public/strokes/${hex}.json`];
      expect(data, `${k.kanji}: public/strokes/${hex}.json`).toBeDefined();
      if (!data) continue;
      expect(data.labels.length).toBe(data.strokes.length);
      if (data.strokes.length !== k.strokeCount) mismatches.push(`${k.kanji} ${data.strokes.length}≠${k.strokeCount}`);
    }
    expect(mismatches).toEqual([]);
  });
});
