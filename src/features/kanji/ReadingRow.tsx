import { useState } from "react";
import { SpeakButton } from "../../components/SpeakButton";
import { useT } from "../../i18n/useT";
import { plainReading } from "../../lib/kanji";
import { Readings } from "./Readings";
import styles from "./Readings.module.css";

/** On'yomi or kun'yomi with a 🔊 button (reads them all) and a romaji toggle. */
export function ReadingRow({ readings }: { readings: string[] }) {
  const { t } = useT();
  const [romaji, setRomaji] = useState(false);
  if (readings.length === 0) return <Readings readings={readings} />;
  return (
    <div className={styles.row}>
      <Readings readings={readings} romaji={romaji} />
      <span className={styles.controls}>
        <SpeakButton text={readings.map(plainReading).join("、")} />
        <button
          type="button"
          className={styles.romajiToggle}
          aria-pressed={romaji}
          onClick={() => setRomaji((v) => !v)}
        >
          {t("kanji.romaji")}
        </button>
      </span>
    </div>
  );
}
