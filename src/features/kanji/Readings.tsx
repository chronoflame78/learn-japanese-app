import { splitOkurigana } from "../../lib/kanji";
import styles from "./Readings.module.css";

/** Readings with okurigana dimmed: た.べる → た(べる). */
export function Readings({ readings }: { readings: string[] }) {
  if (readings.length === 0) return <span aria-hidden="true">—</span>;
  return (
    <ul className={styles.list} lang="ja">
      {readings.map((r) => {
        const { stem, okurigana } = splitOkurigana(r);
        return (
          <li key={r}>
            {stem}
            {okurigana && <span className={styles.okurigana}>{okurigana}</span>}
          </li>
        );
      })}
    </ul>
  );
}

export function HanViet({ values }: { values: string[] }) {
  return (
    <span className={styles.hanViet} lang="vi">
      {values.join(", ")}
    </span>
  );
}
