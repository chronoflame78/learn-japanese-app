import { furiganaReading, isWellFormedFurigana, parseFurigana, stripFurigana } from "./furigana";

describe("furigana markup", () => {
  it("splits text into plain and annotated segments", () => {
    expect(parseFurigana("{日本|にほん}{語|ご}を {話|はな}します")).toEqual([
      { text: "日本", reading: "にほん" },
      { text: "語", reading: "ご" },
      { text: "を " },
      { text: "話", reading: "はな" },
      { text: "します" },
    ]);
  });

  it("returns one plain segment for text without markup", () => {
    expect(parseFurigana("こんにちは")).toEqual([{ text: "こんにちは" }]);
    expect(parseFurigana("")).toEqual([]);
  });

  it("strips readings, keeping the written form", () => {
    expect(stripFurigana("{雨|あめ}が {降|ふ}る")).toBe("雨が 降る");
  });

  it("gives the kana reading", () => {
    expect(furiganaReading("{雨|あめ}が {降|ふ}る")).toBe("あめが ふる");
  });

  it("detects broken markup", () => {
    expect(isWellFormedFurigana("{雨|あめ}が {降|ふ}る")).toBe(true);
    expect(isWellFormedFurigana("{雨|あめ が")).toBe(false);
    expect(isWellFormedFurigana("雨|あめ")).toBe(false);
    expect(isWellFormedFurigana("{雨}")).toBe(false);
  });
});
