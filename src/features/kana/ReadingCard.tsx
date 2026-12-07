import { Link } from "react-router";
import { ProgressBar } from "../../components/ProgressBar";
import { useT } from "../../i18n/useT";
import { countRead } from "../../lib/reading";
import { useAppState } from "../../lib/storage";
import styles from "./KanaHomePage.module.css";
import { useReadingData } from "./useReadingData";

/** Kana home card linking to reading practice, with the read count once passages load. */
export function ReadingCard() {
  const { t } = useT();
  const { reading } = useAppState();
  const data = useReadingData();
  const ready = data.status === "ready";
  const total = ready ? data.passages.length : 0;
  const read = ready ? countRead(data.passages, reading.read) : 0;
  return (
    <Link to="/kana/reading" className={styles.card}>
      <span className={`${styles.glyph} ${styles.glyphWide}`} lang="ja" aria-hidden="true">
        よむ
      </span>
      <span className={styles.title}>{t("reading.title")}</span>
      <span className={styles.count}>{ready ? t("reading.readCount", { read, total }) : t("reading.cardHint")}</span>
      {ready && <ProgressBar value={read} max={total} label={t("reading.title")} />}
    </Link>
  );
}
