import { useSyncExternalStore } from "react";
import { isLocale, type Locale } from "../types/i18n";
import { KANA_SCRIPTS, type KanaRowKey, type KanaScript } from "../types/kana";
import type { ItemProgress, ProgressMap } from "../types/progress";
import { defaultSelection } from "./kana";

/**
 * Everything the app persists in localStorage. The only module that touches
 * localStorage. When the shape changes: bump CURRENT_VERSION and add a step to
 * `migrate` so existing learners keep their data.
 */
export interface AppState {
  version: 2;
  settings: {
    /** null = not chosen yet; follow the browser language. */
    locale: Locale | null;
  };
  /** Learning records for all areas, keyed by item ID ("hira-ka", …). */
  progress: ProgressMap;
  kana: {
    /** Rows chosen for practice, per script: "basic:k", "yoon:ky"… */
    selection: Record<KanaScript, KanaRowKey[]>;
  };
}

export const STORAGE_KEY = "lja:state";
export const CURRENT_VERSION = 2;

export function defaultState(): AppState {
  return {
    version: CURRENT_VERSION,
    settings: { locale: null },
    progress: {},
    kana: { selection: { hiragana: defaultSelection("hiragana"), katakana: defaultSelection("katakana") } },
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const isCount = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v >= 0;

function readProgress(raw: unknown): ProgressMap {
  const result: ProgressMap = {};
  if (!isRecord(raw)) return result;
  for (const [id, entry] of Object.entries(raw)) {
    if (
      isRecord(entry) &&
      isCount(entry.correct) &&
      isCount(entry.wrong) &&
      isCount(entry.streak) &&
      typeof entry.lastSeen === "number" &&
      Number.isFinite(entry.lastSeen)
    ) {
      const item: ItemProgress = {
        correct: entry.correct,
        wrong: entry.wrong,
        streak: entry.streak,
        lastSeen: entry.lastSeen,
      };
      result[id] = item;
    }
  }
  return result;
}

function readSelection(raw: unknown): Record<KanaScript, KanaRowKey[]> {
  const selection = defaultState().kana.selection;
  if (!isRecord(raw)) return selection;
  for (const script of KANA_SCRIPTS) {
    const value = raw[script];
    if (Array.isArray(value)) {
      selection[script] = value.filter((v): v is KanaRowKey => typeof v === "string" && v.includes(":"));
    }
  }
  return selection;
}

/** Turns whatever was stored (any version, possibly corrupt) into a valid current state. */
export function migrate(raw: unknown): AppState {
  if (!isRecord(raw)) return defaultState();
  const settings = isRecord(raw.settings) ? raw.settings : {};
  const locale = isLocale(settings.locale) ? settings.locale : null;

  if (raw.version === 1) {
    // v1 → v2: only settings existed; add empty progress and default selections.
    return { ...defaultState(), settings: { locale } };
  }
  if (raw.version !== CURRENT_VERSION) return defaultState();

  return {
    version: CURRENT_VERSION,
    settings: { locale },
    progress: readProgress(raw.progress),
    kana: { selection: readSelection(isRecord(raw.kana) ? raw.kana.selection : undefined) },
  };
}

export function loadState(): AppState {
  try {
    const text = localStorage.getItem(STORAGE_KEY);
    return text === null ? defaultState() : migrate(JSON.parse(text));
  } catch {
    return defaultState();
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or unavailable (e.g. private mode): keep working without saving.
  }
}

// In-memory copy so React can subscribe to changes.
let current: AppState | null = null;
const listeners = new Set<() => void>();

export function getState(): AppState {
  current ??= loadState();
  return current;
}

export function updateState(update: (state: AppState) => AppState): AppState {
  current = update(getState());
  saveState(current);
  listeners.forEach((listener) => listener());
  return current;
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Forget the in-memory copy (tests clear localStorage between cases). */
export function resetStateCache(): void {
  current = null;
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getState);
}
