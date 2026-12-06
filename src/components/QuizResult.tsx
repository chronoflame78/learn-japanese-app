import { Button, ButtonLink } from "./Button";
import { useT } from "../i18n/useT";
import shared from "../styles/page.module.css";
import styles from "../styles/quiz.module.css";

export interface MissedItem {
  id: string;
  /** The character(s) shown large: "し", "日". */
  primary: string;
  /** The answer shown under it: "shi", "day; sun". */
  secondary: string;
}

interface QuizResultProps {
  score: number;
  total: number;
  missed: MissedItem[];
  backTo: string;
  backLabel: string;
  onRetryMissed: () => void;
  onNewQuiz: () => void;
}

export function QuizResult({ score, total, missed, backTo, backLabel, onRetryMissed, onNewQuiz }: QuizResultProps) {
  const { t } = useT();
  return (
    <section aria-labelledby="quiz-result">
      <h2 id="quiz-result" className={styles.score} tabIndex={-1}>
        {t("practice.score", { score, total })}
      </h2>
      {missed.length === 0 ? (
        <p>{t("practice.perfect")}</p>
      ) : (
        <>
          <h3>{t("practice.missed")}</h3>
          <ul className={styles.missedList}>
            {missed.map((item) => (
              <li key={item.id} className={styles.missedItem}>
                <span className={styles.missedKana} lang="ja">
                  {item.primary}
                </span>
                <span className={styles.missedRomaji}>{item.secondary}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className={shared.actions}>
        {missed.length > 0 && (
          <Button variant="primary" onClick={onRetryMissed}>
            {t("practice.retryMissed")}
          </Button>
        )}
        <Button variant={missed.length > 0 ? "default" : "primary"} onClick={onNewQuiz}>
          {t("practice.newQuiz")}
        </Button>
        <ButtonLink to={backTo}>{backLabel}</ButtonLink>
      </div>
    </section>
  );
}
