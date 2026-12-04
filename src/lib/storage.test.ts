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
    expect(migrate({ version: 2, settings: { locale: "fr" } }).settings.locale).toBeNull();
  });

  it("migrates v1 to v2, keeping the locale", () => {
    const migrated = migrate({ version: 1, settings: { locale: "vi" } });
    expect(migrated.version).toBe(2);
    expect(migrated.settings.locale).toBe("vi");
    expect(migrated.progress).toEqual({});
    expect(migrated.kana.selection).toEqual(defaultState().kana.selection);
  });

  it("drops malformed progress entries individually", () => {
    const migrated = migrate({
      version: 2,
      progress: {
        "hira-a": { correct: 1, wrong: 0, streak: 1, lastSeen: 10 },
        "hira-i": { correct: -1, wrong: 0, streak: 0, lastSeen: 10 },
        "hira-u": "oops",
      },
    });
    expect(Object.keys(migrated.progress)).toEqual(["hira-a"]);
  });

  it("updateState persists the change and updates getState", () => {
    updateState((s) => ({ ...s, settings: { locale: "en" } }));
    expect(getState().settings.locale).toBe("en");
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null").settings).toEqual({ locale: "en" });
  });
});
