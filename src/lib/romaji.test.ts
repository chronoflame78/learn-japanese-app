import { describe, expect, it } from "vitest";
import { kanaToRomaji } from "./romaji";

describe("kanaToRomaji", () => {
  it.each([
    ["ニチ", "nichi"],
    ["ジツ", "jitsu"],
    ["ひ", "hi"],
    ["シャ", "sha"],
    ["きょう", "kyō"],
    ["コウ", "kō"],
    ["キュウ", "kyū"],
    ["とお", "tō"],
    ["おおきい", "ōkii"],
    ["セイ", "sei"],
    ["コーヒー", "kōhī"],
    ["がっこう", "gakkō"],
    ["まっちゃ", "matcha"],
    ["ジッ", "ji'"],
    ["きんえん", "kin'en"],
    ["ほんや", "hon'ya"],
    ["ほん", "hon"],
  ])("%s → %s", (kana, romaji) => {
    expect(kanaToRomaji(kana)).toBe(romaji);
  });

  it("keeps the okurigana boundary", () => {
    expect(kanaToRomaji("た.べる")).toBe("ta.beru");
    expect(kanaToRomaji("おも.う")).toBe("omo.u");
    expect(kanaToRomaji("みっ.つ")).toBe("mit.tsu");
  });
});
