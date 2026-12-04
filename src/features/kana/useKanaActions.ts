import { useCallback, useMemo } from "react";
import { kanaIdPrefix } from "../../lib/kana";
import { recordAnswer } from "../../lib/progress";
import { updateState } from "../../lib/storage";
import type { KanaRowKey, KanaScript } from "../../types/kana";

/** Writes for the kana feature. Reads come from `useAppState()`. */
export function useKanaActions() {
  const record = useCallback((id: string, correct: boolean) => {
    updateState((s) => ({
      ...s,
      progress: { ...s.progress, [id]: recordAnswer(s.progress[id], correct, Date.now()) },
    }));
  }, []);

  const setSelection = useCallback((script: KanaScript, selection: KanaRowKey[]) => {
    updateState((s) => ({ ...s, kana: { selection: { ...s.kana.selection, [script]: selection } } }));
  }, []);

  const resetProgress = useCallback((script: KanaScript) => {
    const prefix = kanaIdPrefix(script);
    updateState((s) => ({
      ...s,
      progress: Object.fromEntries(Object.entries(s.progress).filter(([id]) => !id.startsWith(prefix))),
    }));
  }, []);

  return useMemo(() => ({ record, setSelection, resetProgress }), [record, setSelection, resetProgress]);
}
