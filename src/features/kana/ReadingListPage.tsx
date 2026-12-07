import { useState } from "react";
import { Link } from "react-router";
import { Button } from "../../components/Button";
import { pickLocale } from "../../i18n/pickLocale";
import { useT } from "../../i18n/useT";
import { countRead, sentenceKana } from "../../lib/reading";
import { useAppState } from "../../lib/storage";
import shared from "../../styles/page.module.css";
import { READING_LEVELS, type ReadingPassage } from "../../types/reading";
import styles from "./ReadingListPage.module.css";
import { useReadingActions } from "./useReadingActions";
import { WithPassages } from "./WithPassages";

export function ReadingListPage() {
  const { t } = useT();
  return (
    <>
      <p className={shared.topLinks}>
        <Link to="/kana">← {t("nav.kana")}</Link>
      </p>
      <h1>{t("reading.title")}</h1>
      <p className={shared.lead}>{t("reading.intro")}</p>
      <WithPassages>{(passages) => <List passages={passages} />}</WithPassages>
    </>
  );
}

function List({ passages }: { passages: ReadingPassage[] }) {
  const { t, locale } = useT();
  const { reading } = useAppState();
  const { resetReading } = useReadingActions();
  const [confirming, setConfirming] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  return (
    <>
      {READING_LEVELS.map((level) => {
        const items = passages.filter((p) => p.level === level);
        if (items.length === 0) return null;
        const headingId = `reading-level-${level}`;
        return (
          <section key={level} aria-labelledby={headingId} className={styles.section}>
            <h2 id={headingId}>{t(`reading.level.${level}`)}</h2>
            <p className={styles.hint}>
              {t(`reading.levelHint.${level}`)}{" "}
              <span className={styles.count}>
                · {t("reading.readCount", { read: countRead(items, reading.read), total: items.length })}
              </span>
            </p>
            <ul className={styles.cards}>
              {items.map((p) => {
                const read = p.id in reading.read;
                const first = p.sentences[0];
                return (
                  <li key={p.id}>
                    <Link to={`/kana/reading/${p.id}`} className={styles.card}>
                      <span className={styles.title}>{pickLocale(p.title, locale)}</span>
                      {first && (
                        <span className={styles.preview} lang="ja">
                          {sentenceKana(first.tokens, false)}
                        </span>
                      )}
                      <span className={styles.meta}>
                        {t("reading.sentences", { n: p.sentences.length })}
                        {read && (
                          <span className={styles.badge}>
                            <span aria-hidden="true">✓ </span>
                            {t("reading.readBadge")}
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      {countRead(passages, reading.read) > 0 &&
        (confirming ? (
          <div className={styles.confirm} role="group">
            <p>{t("reading.resetConfirm")}</p>
            <Button
              variant="danger"
              onClick={() => {
                resetReading();
                setConfirming(false);
                setResetDone(true);
              }}
            >
              {t("practice.resetYes")}
            </Button>
            <Button onClick={() => setConfirming(false)}>{t("common.cancel")}</Button>
          </div>
        ) : (
          <Button
            variant="danger"
            onClick={() => {
              setResetDone(false);
              setConfirming(true);
            }}
          >
            {t("reading.reset")}
          </Button>
        ))}
      <p aria-live="polite">{resetDone ? t("practice.resetDone") : ""}</p>
    </>
  );
}
