import { splitOkurigana } from "../../lib/kanji";
import { kanaToRomaji } from "../../lib/romaji";
import styles from "./Readings.module.css";

/** Readings with okurigana dimmed: た.べる → た(べる). With `romaji`, each shows its romaji under it. */
export function Readings({ readings, romaji = false }: { readings: string[]; romaji?: boolean }) {
  if (readings.length === 0) return <span aria-hidden="true">—</span>;
  return (
    <ul className={styles.list}>
      {readings.map((r) => {
        const { stem, okurigana } = splitOkurigana(r);
        const latin = splitOkurigana(kanaToRomaji(r));
        return (
          <li key={r} className={romaji ? styles.withRomaji : undefined}>
            <span lang="ja">
              {stem}
              {okurigana && <span className={styles.okurigana}>{okurigana}</span>}
            </span>
            {romaji && (
              <span className={styles.romaji}>
                {latin.stem}
                {latin.okurigana && <span className={styles.okurigana}>{latin.okurigana}</span>}
              </span>
            )}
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
