import { STORAGE_KEY, defaultState, getState, loadState, migrate, saveState, updateState } from "./storage";

describe("storage", () => {
  it("returns defaults when nothing is stored", () => {
    expect(loadState()).toEqual(defaultState());
  });

  it("default kana selection is all basic rows", () => {
    expect(defaultState().kana.selection.hiragana).toContain("basic:k");
    expect(defaultState().kana.selection.hiragana).not.toContain("yoon:ky");
  });

  it("returns defaults when stored data is corrupt", () => {
    localStorage.setItem(STORAGE_KEY, "{not json");
    expect(loadState()).toEqual(defaultState());
  });

  it("round-trips saved state", () => {
    const state = defaultState();
    state.settings.locale = "vi";
    state.progress["hira-ka"] = { correct: 2, wrong: 1, streak: 1, lastSeen: 5 };
    saveState(state);
    expect(loadState()).toEqual(state);
  });

  it("drops an invalid locale", () => {
    expect(migrate({ version: 3, settings: { locale: "fr" } }).settings.locale).toBeNull();
  });

  it("migrates v1 to the current version, keeping the locale", () => {
    const migrated = migrate({ version: 1, settings: { locale: "vi" } });
    expect(migrated.version).toBe(5);
    expect(migrated.settings.locale).toBe("vi");
    expect(migrated.progress).toEqual({});
    expect(migrated.kana.selection).toEqual(defaultState().kana.selection);
  });

  it("drops malformed progress entries individually", () => {
    const migrated = migrate({
      version: 3,
      progress: {
        "hira-a": { correct: 1, wrong: 0, streak: 1, lastSeen: 10 },
        "hira-i": { correct: -1, wrong: 0, streak: 0, lastSeen: 10 },
        "hira-u": "oops",
      },
    });
    expect(Object.keys(migrated.progress)).toEqual(["hira-a"]);
  });

  it("migrates v2 to the current version, keeping kana progress and selection", () => {
    const v2 = {
      version: 2,
      settings: { locale: "vi" },
      progress: { "hira-ka": { correct: 3, wrong: 1, streak: 2, lastSeen: 9 } },
      kana: { selection: { hiragana: ["basic:k"], katakana: ["basic:a"] } },
    };
    const migrated = migrate(v2);
    expect(migrated.version).toBe(5);
    expect(migrated.settings.locale).toBe("vi");
    expect(migrated.progress).toEqual(v2.progress);
    expect(migrated.kana.selection).toEqual(v2.kana.selection);
    expect(migrated.kanji.selection).toEqual({ lessons: [1], source: "both" });
  });

  it("migrates v3 to the current version, keeping everything and adding default reading state", () => {
    const v3 = {
      version: 3,
      settings: { locale: "en" },
      progress: { "kanji-日": { correct: 1, wrong: 0, streak: 1, lastSeen: 7 } },
      kana: { selection: { hiragana: ["basic:s"], katakana: ["basic:a"] } },
      kanji: { selection: { lessons: [2, 4], source: "book" } },
    };
    const migrated = migrate(v3);
    expect(migrated.version).toBe(5);
    expect(migrated.progress).toEqual(v3.progress);
    expect(migrated.kana.selection).toEqual(v3.kana.selection);
    expect(migrated.kanji.selection).toEqual(v3.kanji.selection);
    expect(migrated.reading).toEqual({ read: {}, spacing: true });
  });

  it("drops malformed reading fields individually", () => {
    const migrated = migrate({
      version: 4,
      reading: { read: { a: 5, b: "x", c: Number.NaN }, spacing: "no" },
    });
    expect(migrated.reading).toEqual({ read: { a: 5 }, spacing: true });
    expect(migrate({ version: 4, reading: { read: {}, spacing: false } }).reading.spacing).toBe(false);
  });

  it("drops invalid kanji lessons and sources", () => {
    const migrated = migrate({ version: 3, kanji: { selection: { lessons: [3, 0, 51, 2.5, 3, 1], source: "x" } } });
    expect(migrated.kanji.selection).toEqual({ lessons: [1, 3], source: "both" });
  });

  it("migrates v4 to v5, keeping everything and adding default grammar state", () => {
    const v4 = {
      version: 4,
      settings: { locale: "vi" },
      progress: { "kanji-日": { correct: 1, wrong: 0, streak: 1, lastSeen: 7 } },
      kana: { selection: { hiragana: ["basic:s"], katakana: ["basic:a"] } },
      kanji: { selection: { lessons: [2], source: "both" } },
      reading: { read: { r1: 3 }, spacing: false },
    };
    const migrated = migrate(v4);
    expect(migrated.version).toBe(5);
    expect(migrated.progress).toEqual(v4.progress);
    expect(migrated.reading).toEqual(v4.reading);
    expect(migrated.grammar).toEqual({ selection: { levels: ["n5"], lessons: [] }, furigana: true, explanation: "short" });
  });

  it("drops malformed grammar fields individually", () => {
    const migrated = migrate({
      version: 5,
      grammar: { selection: { levels: ["n3", "n9", "n3", 1], lessons: [25, 0, 99, 3] }, furigana: "yes", explanation: "long" },
    });
    expect(migrated.grammar).toEqual({
      selection: { levels: ["n3"], lessons: [3, 25] },
      furigana: true,
      explanation: "long",
    });
  });

  it("updateState persists the change and updates getState", () => {
    updateState((s) => ({ ...s, settings: { locale: "en" } }));
    expect(getState().settings.locale).toBe("en");
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null").settings).toEqual({ locale: "en" });
  });
});
