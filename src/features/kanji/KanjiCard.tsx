import { Link } from "react-router";
import { useT } from "../../i18n/useT";
import { pickLocale } from "../../i18n/pickLocale";
import { kanjiPath } from "../../lib/kanji";
import type { ItemStatus } from "../../lib/progress";
import type { Kanji } from "../../types/kanji";
import styles from "./KanjiCard.module.css";

/** Grid tile for one kanji on a lesson page; badges say which source(s) put it in `lesson`. */
export function KanjiCard({ kanji: k, lesson, status }: { kanji: Kanji; lesson: number; status: ItemStatus }) {
  const { t, locale } = useT();
  return (
    <Link to={kanjiPath(k)} className={styles.card}>
      <span className={styles.kanji} lang="ja">
        {k.kanji}
      </span>
      <span className={styles.meaning}>{pickLocale(k.meaning, locale)}</span>
      {locale === "vi" && (
        <span className={styles.hanViet} lang="vi">
          {k.hanViet.join(", ")}
        </span>
      )}
      <span className={styles.badges}>
        {k.sources.book === lesson && <span className={styles.badge}>{t("kanji.badge.book")}</span>}
        {k.sources.vocab === lesson && <span className={styles.badge}>{t("kanji.badge.vocab")}</span>}
      </span>
      {status !== "unseen" && <span className={`${styles.dot} ${styles[status]}`} aria-hidden="true" />}
      <span className="visually-hidden">, {t(`practice.status.${status}`)}</span>
    </Link>
  );
}
