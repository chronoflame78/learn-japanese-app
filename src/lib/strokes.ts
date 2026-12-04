import { useEffect, useState } from "react";
import type { StrokeData } from "../types/strokes";

// Shape of the JSON is checked by src/data/kana/kana.test.ts.
let pending: Promise<StrokeData> | null = null;

/** Loads the kana stroke data once, on first use (kept out of the initial bundle). */
export function loadKanaStrokes(): Promise<StrokeData> {
  pending ??= import("../data/strokes/kana.json").then((m) => m.default as unknown as StrokeData);
  pending.catch(() => {
    pending = null; // allow a retry next time
  });
  return pending;
}

export type StrokeDataState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; data: StrokeData };

export function useKanaStrokes(): StrokeDataState {
  const [state, setState] = useState<StrokeDataState>({ status: "loading" });
  useEffect(() => {
    let active = true;
    loadKanaStrokes().then(
      (data) => active && setState({ status: "ready", data }),
      () => active && setState({ status: "error" }),
    );
    return () => {
      active = false;
    };
  }, []);
  return state;
}
