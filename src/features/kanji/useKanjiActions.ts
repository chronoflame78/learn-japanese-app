import { useCallback, useMemo } from "react";
import { recordAnswer } from "../../lib/progress";
import { updateState } from "../../lib/storage";
import type { KanjiSelection } from "../../types/kanji";

/** Writes for the kanji feature. Reads come from `useAppState()`. */
export function useKanjiActions() {
  const record = useCallback((id: string, correct: boolean) => {
    updateState((s) => ({
      ...s,
      progress: { ...s.progress, [id]: recordAnswer(s.progress[id], correct, Date.now()) },
    }));
  }, []);

  const setSelection = useCallback((selection: KanjiSelection) => {
    updateState((s) => ({ ...s, kanji: { selection } }));
  }, []);

  const resetProgress = useCallback(() => {
    updateState((s) => ({
      ...s,
      progress: Object.fromEntries(Object.entries(s.progress).filter(([id]) => !id.startsWith("kanji-"))),
    }));
  }, []);

  return useMemo(() => ({ record, setSelection, resetProgress }), [record, setSelection, resetProgress]);
}
