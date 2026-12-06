import { useEffect, useState } from "react";
import type { StrokeData } from "../types/strokes";

/** Loads stroke data for the given characters. Must be a stable (module-level) function. */
export type StrokeLoader = (chars: string[]) => Promise<StrokeData>;

// Kana: one bundled file, loaded on first use. Its shape is checked by src/data/kana/kana.test.ts.
let kanaPending: Promise<StrokeData> | null = null;

export const loadKanaStrokes: StrokeLoader = () => {
  kanaPending ??= import("../data/strokes/kana.json").then((m) => m.default as unknown as StrokeData);
  kanaPending.catch(() => {
    kanaPending = null; // allow a retry next time
  });
  return kanaPending;
};

// Kanji: one file per character in public/strokes/<hex>.json (see scripts/build-strokes.mjs).
const kanjiCache = new Map<string, Promise<StrokeData[string]>>();

function strokeUrl(ch: string): string {
  const hex = (ch.codePointAt(0) ?? 0).toString(16).padStart(5, "0");
  return `${import.meta.env.BASE_URL}strokes/${hex}.json`;
}

export const loadKanjiStrokes: StrokeLoader = async (chars) => {
  const entries = await Promise.all(
    chars.map(async (ch) => {
      let pending = kanjiCache.get(ch);
      if (!pending) {
        pending = fetch(strokeUrl(ch)).then((r) => {
          if (!r.ok) throw new Error(`No stroke data for ${ch}`);
          return r.json() as Promise<StrokeData[string]>;
        });
        pending.catch(() => kanjiCache.delete(ch));
        kanjiCache.set(ch, pending);
      }
      return [ch, await pending] as const;
    }),
  );
  return Object.fromEntries(entries);
};

export type StrokeDataState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; data: StrokeData };

export function useStrokes(load: StrokeLoader, text: string): StrokeDataState {
  const [state, setState] = useState<{ key: string; value: StrokeDataState }>({
    key: text,
    value: { status: "loading" },
  });

  useEffect(() => {
    let active = true;
    load([...text]).then(
      (data) => active && setState({ key: text, value: { status: "ready", data } }),
      () => active && setState({ key: text, value: { status: "error" } }),
    );
    return () => {
      active = false;
    };
  }, [load, text]);

  // A result for a previous `text` is not shown while the new one loads.
  return state.key === text ? state.value : { status: "loading" };
}
