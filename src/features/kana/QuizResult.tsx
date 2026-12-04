import { Button, ButtonLink } from "../../components/Button";
import { useT } from "../../i18n/useT";
import type { Kana, KanaScript } from "../../types/kana";
import shared from "./kana.module.css";
import styles from "./QuizPage.module.css";

interface QuizResultProps {
  script: KanaScript;
  score: number;
  total: number;
  missed: Kana[];
  onRetryMissed: () => void;
  onNewQuiz: () => void;
}

export function QuizResult({ script, score, total, missed, onRetryMissed, onNewQuiz }: QuizResultProps) {
  const { t } = useT();
  return (
    <section aria-labelledby="quiz-result">
      <h2 id="quiz-result" className={styles.score} tabIndex={-1}>
        {t("kana.score", { score, total })}
      </h2>
      {missed.length === 0 ? (
        <p>{t("kana.perfect")}</p>
      ) : (
        <>
          <h3>{t("kana.missed")}</h3>
          <ul className={styles.missedList}>
            {missed.map((item) => (
              <li key={item.id} className={styles.missedItem}>
                <span className={styles.missedKana} lang="ja">
                  {item.kana}
                </span>
                <span className={styles.missedRomaji}>{item.romaji}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className={shared.actions}>
        {missed.length > 0 && (
          <Button variant="primary" onClick={onRetryMissed}>
            {t("kana.retryMissed")}
          </Button>
        )}
        <Button variant={missed.length > 0 ? "default" : "primary"} onClick={onNewQuiz}>
          {t("kana.newQuiz")}
        </Button>
        <ButtonLink to={`/kana/${script}`}>{t("kana.backToChart")}</ButtonLink>
      </div>
    </section>
  );
}
