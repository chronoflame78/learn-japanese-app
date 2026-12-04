import { chartSections, defaultSelection, itemsForSelection } from "./kana";

describe("kana helpers", () => {
  it("builds chart sections in order with gaps for empty cells", () => {
    const sections = chartSections("hiragana");
    expect(sections.map((s) => s.group)).toEqual(["basic", "dakuten", "yoon"]);
    const yRow = sections[0]?.rows.find((r) => r.row === "y");
    expect(yRow?.cells.map((c) => c?.kana)).toEqual(["や", undefined, "ゆ", undefined, "よ"]);
    expect(chartSections("katakana").map((s) => s.group)).toContain("extended");
  });

  it("selects items by row and falls back to basic rows when nothing matches", () => {
    expect(itemsForSelection("hiragana", ["basic:k"]).items.map((k) => k.kana)).toEqual([
      "か", "き", "く", "け", "こ",
    ]);
    const fallback = itemsForSelection("hiragana", ["nope:x"]);
    expect(fallback.usedFallback).toBe(true);
    expect(fallback.items).toHaveLength(46);
    expect(defaultSelection("katakana")).toHaveLength(11);
  });
});
