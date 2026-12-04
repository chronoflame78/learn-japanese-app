import type { Kana } from "../../types/kana";
import { KANA_GROUPS } from "../../types/kana";
import strokeData from "../strokes/kana.json";
import hiragana from "./hiragana.json";
import katakana from "./katakana.json";

const hira = hiragana as Kana[];
const kata = katakana as Kana[];
const strokes = strokeData as Record<string, { strokes: string[]; labels: number[][] }>;

const HIRAGANA = /^[\u3041-\u309F]+$/u;
const KATAKANA = /^[\u30A0-\u30FF]+$/u;

describe.each([
  ["hiragana", hira, "hira", HIRAGANA],
  ["katakana", kata, "kata", KATAKANA],
] as const)("%s data", (_, items, prefix, script) => {
  it("has unique, well-formed IDs", () => {
    const ids = items.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(new RegExp(`^${prefix}-(ext-)?[a-z]+$`));
  });

  it("uses only its own script", () => {
    for (const item of items) expect(item.kana, item.id).toMatch(script);
  });

  it("has lowercase ASCII romaji and alternatives", () => {
    for (const item of items) {
      for (const r of [item.romaji, ...(item.altRomaji ?? [])]) expect(r, item.id).toMatch(/^[a-z]+$/);
    }
  });

  it("has valid groups and chart positions, one item per cell", () => {
    const cells = new Set<string>();
    for (const item of items) {
      expect(KANA_GROUPS).toContain(item.group);
      expect(item.col).toBeGreaterThanOrEqual(0);
      expect(item.col).toBeLessThanOrEqual(4);
      const cell = `${item.group}:${item.row}:${item.col}`;
      expect(cells.has(cell), cell).toBe(false);
      cells.add(cell);
    }
  });

  it("has 46 basic, 25 dakuten and 33 yōon items", () => {
    const count = (g: string) => items.filter((i) => i.group === g).length;
    expect([count("basic"), count("dakuten"), count("yoon")]).toEqual([46, 25, 33]);
  });

  it("has stroke data for every character", () => {
    for (const item of items) {
      for (const ch of item.kana) {
        const entry = strokes[ch];
        expect(entry, `${item.id}: ${ch}`).toBeDefined();
        expect(entry?.strokes.length).toBeGreaterThan(0);
        expect(entry?.labels.length).toBe(entry?.strokes.length);
        for (const label of entry?.labels ?? []) expect(label).toHaveLength(2);
      }
    }
  });
});

describe("hiragana and katakana", () => {
  it("every hiragana item has a katakana twin with the same sound and position", () => {
    const byKey = new Map(kata.map((k) => [k.id.replace(/^kata-/, ""), k]));
    for (const h of hira) {
      const twin = byKey.get(h.id.replace(/^hira-/, ""));
      expect(twin, h.id).toBeDefined();
      expect([twin?.romaji, twin?.group, twin?.row, twin?.col]).toEqual([h.romaji, h.group, h.row, h.col]);
    }
  });

  it("extended items exist only in katakana", () => {
    expect(hira.filter((i) => i.group === "extended")).toEqual([]);
    expect(kata.filter((i) => i.group === "extended")).toHaveLength(20);
  });
});
