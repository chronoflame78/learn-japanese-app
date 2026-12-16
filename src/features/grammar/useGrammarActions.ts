import { useCallback, useMemo } from "react";
import { recordAnswer } from "../../lib/progress";
import { updateState } from "../../lib/storage";
import type { ExplanationLength, GrammarSelection } from "../../types/grammar";

/** Writes for the grammar feature. Reads come from `useAppState()`. */
export function useGrammarActions() {
  const record = useCallback((id: string, correct: boolean) => {
    updateState((s) => ({
      ...s,
      progress: { ...s.progress, [id]: recordAnswer(s.progress[id], correct, Date.now()) },
    }));
  }, []);

  const setSelection = useCallback((selection: GrammarSelection) => {
    updateState((s) => ({ ...s, grammar: { ...s.grammar, selection } }));
  }, []);

  const setFurigana = useCallback((furigana: boolean) => {
    updateState((s) => ({ ...s, grammar: { ...s.grammar, furigana } }));
  }, []);

  const setExplanation = useCallback((explanation: ExplanationLength) => {
    updateState((s) => ({ ...s, grammar: { ...s.grammar, explanation } }));
  }, []);

  const resetProgress = useCallback(() => {
    updateState((s) => ({
      ...s,
      progress: Object.fromEntries(Object.entries(s.progress).filter(([id]) => !id.startsWith("grammar-"))),
    }));
  }, []);

  return useMemo(
    () => ({ record, setSelection, setFurigana, setExplanation, resetProgress }),
    [record, setSelection, setFurigana, setExplanation, resetProgress],
  );
}
