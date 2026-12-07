import { useState } from "react";
import { Link } from "react-router";
import { Button } from "../../components/Button";
import { ProgressBar } from "../../components/ProgressBar";
import { useT } from "../../i18n/useT";
import { KANA } from "../../lib/kana";
import { countKnown } from "../../lib/progress";
import { useAppState } from "../../lib/storage";
import { KANA_SCRIPTS, type KanaScript } from "../../types/kana";
import shared from "../../styles/page.module.css";
import styles from "./KanaHomePage.module.css";
import { ReadingCard } from "./ReadingCard";
import { useKanaActions } from "./useKanaActions";

const GLYPH: Record<KanaScript, string> = { hiragana: "あ", katakana: "ア" };

export function KanaHomePage() {
  const { t } = useT();
  const { progress } = useAppState();
  const { resetProgress } = useKanaActions();
  const [confirming, setConfirming] = useState<KanaScript | null>(null);
  const [resetDone, setResetDone] = useState(false);

  return (
    <>
      <h1>{t("nav.kana")}</h1>
      <p className={shared.lead}>{t("kana.intro")}</p>
      <ul className={styles.cards}>
        {KANA_SCRIPTS.map((script) => {
          const ids = KANA[script].map((k) => k.id);
          const known = countKnown(ids, progress);
          return (
            <li key={script}>
              <Link to={`/kana/${script}`} className={styles.card}>
                <span className={styles.glyph} lang="ja" aria-hidden="true">
                  {GLYPH[script]}
                </span>
                <span className={styles.title}>{t(`kana.${script}`)}</span>
                <span className={styles.count}>{t("kana.knownCount", { known, total: ids.length })}</span>
                <ProgressBar value={known} max={ids.length} label={t(`kana.${script}`)} />
              </Link>
            </li>
          );
        })}
        <li>
          <ReadingCard />
        </li>
      </ul>

      {confirming ? (
        <div className={styles.confirm} role="group">
          <p>{t("kana.resetConfirm", { script: t(`kana.${confirming}`) })}</p>
          <Button
            variant="danger"
            onClick={() => {
              resetProgress(confirming);
              setConfirming(null);
              setResetDone(true);
            }}
          >
            {t("practice.resetYes")}
          </Button>
          <Button onClick={() => setConfirming(null)}>{t("common.cancel")}</Button>
        </div>
      ) : (
        <div className={styles.reset}>
          {KANA_SCRIPTS.map((script) => (
            <Button
              key={script}
              variant="danger"
              onClick={() => {
                setResetDone(false);
                setConfirming(script);
              }}
            >
              {t("kana.reset", { script: t(`kana.${script}`) })}
            </Button>
          ))}
          <span aria-live="polite">{resetDone ? t("practice.resetDone") : ""}</span>
        </div>
      )}
    </>
  );
}
