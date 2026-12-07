import { useCallback, useEffect, useState } from "react";
import { loadPassages } from "../../lib/reading";
import type { ReadingPassage } from "../../types/reading";

export type ReadingDataState =
  | { status: "loading" }
  | { status: "error"; retry: () => void }
  | { status: "ready"; passages: ReadingPassage[] };

/** Loads the reading passages (a lazy chunk), with retry after a failure. */
export function useReadingData(): ReadingDataState {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<{ attempt: number; passages: ReadingPassage[] | null }>({
    attempt: -1,
    passages: null,
  });
  const retry = useCallback(() => setAttempt((a) => a + 1), []);

  useEffect(() => {
    let active = true;
    loadPassages().then(
      (passages) => active && setState({ attempt, passages }),
      () => active && setState({ attempt, passages: null }),
    );
    return () => {
      active = false;
    };
  }, [attempt]);

  if (state.attempt !== attempt) return { status: "loading" };
  if (!state.passages) return { status: "error", retry };
  return { status: "ready", passages: state.passages };
}
