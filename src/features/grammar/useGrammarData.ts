import { useCallback, useEffect, useState } from "react";
import { cachedGrammarLevels, loadGrammarLevels, type GrammarLevels } from "../../lib/grammar";
import type { JlptLevel } from "../../types/grammar";

export type GrammarDataState =
  | { status: "loading" }
  | { status: "error"; retry: () => void }
  | { status: "ready"; levels: GrammarLevels };

/** Loads the given levels (each once per session). */
export function useGrammarData(levels: readonly JlptLevel[]): GrammarDataState {
  const key = levels.join(",");
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<{ key: string; attempt: number; levels: GrammarLevels | null }>({
    key: "",
    attempt: -1,
    levels: null,
  });
  const retry = useCallback(() => setAttempt((a) => a + 1), []);

  useEffect(() => {
    let active = true;
    const wanted = key === "" ? [] : (key.split(",") as JlptLevel[]);
    loadGrammarLevels(wanted).then(
      (loaded) => active && setState({ key, attempt, levels: loaded }),
      () => active && setState({ key, attempt, levels: null }),
    );
    return () => {
      active = false;
    };
  }, [key, attempt]);

  if (state.key !== key || state.attempt !== attempt) {
    const cached = cachedGrammarLevels(levels);
    return cached ? { status: "ready", levels: cached } : { status: "loading" };
  }
  if (!state.levels) return { status: "error", retry };
  return { status: "ready", levels: state.levels };
}
