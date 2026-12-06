import { useCallback, useEffect, useState } from "react";
import { loadKanji, type KanjiIndex } from "../../lib/kanji";

export type KanjiDataState =
  | { status: "loading" }
  | { status: "error"; retry: () => void }
  | { status: "ready"; index: KanjiIndex };

export function useKanjiData(): KanjiDataState {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<{ attempt: number; index: KanjiIndex | null; failed: boolean }>({
    attempt: -1,
    index: null,
    failed: false,
  });
  const retry = useCallback(() => setAttempt((a) => a + 1), []);

  useEffect(() => {
    let active = true;
    loadKanji().then(
      (index) => active && setState({ attempt, index, failed: false }),
      () => active && setState({ attempt, index: null, failed: true }),
    );
    return () => {
      active = false;
    };
  }, [attempt]);

  if (state.attempt !== attempt) return { status: "loading" };
  if (state.failed || !state.index) return { status: "error", retry };
  return { status: "ready", index: state.index };
}
