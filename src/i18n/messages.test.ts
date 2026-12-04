import en from "./en.json";
import vi from "./vi.json";

describe("UI messages", () => {
  it("en.json and vi.json have the same keys", () => {
    expect(Object.keys(vi).sort()).toEqual(Object.keys(en).sort());
  });

  it.each([
    ["en", en],
    ["vi", vi],
  ])("%s has no empty strings", (_, file) => {
    const empty = Object.entries(file).filter(([, value]) => value.trim() === "");
    expect(empty).toEqual([]);
  });
});
