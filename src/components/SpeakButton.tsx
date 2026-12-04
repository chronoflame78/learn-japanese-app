import { useT } from "../i18n/useT";
import { useSpeech } from "../lib/useSpeech";
import styles from "./SpeakButton.module.css";

/** Plays `text` with a Japanese voice. Renders nothing if the device has none. */
export function SpeakButton({ text }: { text: string }) {
  const { t } = useT();
  const speak = useSpeech();
  if (!speak) return null;
  return (
    <button type="button" className={styles.button} onClick={() => speak(text)} aria-label={t("common.play")}>
      <span aria-hidden="true">🔊</span>
    </button>
  );
}
