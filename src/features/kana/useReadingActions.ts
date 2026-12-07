import { useCallback, useMemo } from "react";
import { updateState } from "../../lib/storage";

/** Writes for reading practice. Reads come from `useAppState().reading`. */
export function useReadingActions() {
  const setRead = useCallback((id: string, read: boolean) => {
    updateState((s) => {
      const marks = { ...s.reading.read };
      if (read) marks[id] = Date.now();
      else delete marks[id];
      return { ...s, reading: { ...s.reading, read: marks } };
    });
  }, []);

  const setSpacing = useCallback((spacing: boolean) => {
    updateState((s) => ({ ...s, reading: { ...s.reading, spacing } }));
  }, []);

  const resetReading = useCallback(() => {
    updateState((s) => ({ ...s, reading: { ...s.reading, read: {} } }));
  }, []);

  return useMemo(() => ({ setRead, setSpacing, resetReading }), [setRead, setSpacing, resetReading]);
}
