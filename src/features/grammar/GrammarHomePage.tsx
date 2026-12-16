import { useState } from "react";
import { Link } from "react-router";
import { Button, ButtonLink } from "../../components/Button";
import { ProgressBar } from "../../components/ProgressBar";
import { GRAMMAR_SUMMARY } from "../../data/grammar/index";
import { useT } from "../../i18n/useT";
import { GRAMMAR_QUIZ_MODES, type GrammarQuizMode } from "../../lib/grammar";
import { countKnown } from "../../lib/progress";
import { useAppState } from "../../lib/storage";
import shared from "../../styles/page.module.css";
import practice from "../../styles/practice.module.css";
import { JLPT_LEVELS, MNN_LEVELS, type JlptLevel } from "../../types/grammar";
import styles from "./Grammar.module.css";
import { useGrammarActions } from "./useGrammarActions";

export function GrammarHomePage() {
  const { t } = useT();
  const { progress, grammar } = useAppState();
  const { setSelection, resetProgress } = useGrammarActions();
  const [mode, setMode] = useState<GrammarQuizMode>("blank");
  const [confirming, setConfirming] = useState(false);

  const selection = grammar.selection;
  const selected = new Set(selection.levels.filter((level) => GRAMMAR_SUMMARY[level].length > 0));
  // Counts from the summary; a lesson filter narrows N5/N4 and is shown as a notice.
  const selectedCount = [...selected].reduce((sum, level) => sum + GRAMMAR_SUMMARY[level].length, 0);
  const lessonFilter = selection.lessons.length > 0 && selection.levels.some((l) => MNN_LEVELS.includes(l));

  const toggleLevel = (level: JlptLevel) => {
    const next = new Set(selected);
    if (next.has(level)) next.delete(level);
    else next.add(level);
    setSelection({ ...selection, levels: JLPT_LEVELS.filter((l) => next.has(l)) });
  };

  return (
    <>
      <h1>{t("nav.grammar")}</h1>
      <p className={shared.lead}>{t("grammar.intro")}</p>

      <h2 className="visually-hidden">{t("grammar.backToLevels")}</h2>
      <ul className={styles.levels}>
        {JLPT_LEVELS.map((level) => {
          const ids = GRAMMAR_SUMMARY[level];
          const hasData = ids.length > 0;
          const known = countKnown(ids, progress);
          const name = t(`grammar.level.${level}`);
          return (
            <li key={level} className={`${styles.levelCard} ${hasData ? "" : styles.empty}`}>
              <label className={styles.check}>
                <input
                  type="checkbox"
                  checked={selected.has(level)}
                  disabled={!hasData}
                  onChange={() => toggleLevel(level)}
                  aria-label={t("grammar.includeLevel", { level: name })}
                />
              </label>
              <div className={styles.info}>
                <div className={styles.title}>
                  {hasData ? (
                    <Link to={`/grammar/${level}`} className={styles.levelName}>
                      {name}
                    </Link>
                  ) : (
                    <span className={styles.levelName}>{name}</span>
                  )}
                  <span className={styles.meta}>{t(`grammar.levelHint.${level}`)}</span>
                </div>
                {hasData ? (
                  <>
                    <span className={styles.meta}>
                      {t("grammar.pointCount", { count: ids.length })} · {t("grammar.knownCount", { known, total: ids.length })}
                    </span>
                    <ProgressBar value={known} max={ids.length} label={name} />
                  </>
                ) : (
                  <span className={styles.meta}>{t("kanji.comingSoon")}</span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <p className={styles.note}>{t("grammar.levelsNote")}</p>

      {lessonFilter && (
        <p className={shared.notice}>
          {t("grammar.lessonsFilter", { lessons: selection.lessons.join(", ") })}{" "}
          <Button onClick={() => setSelection({ ...selection, lessons: [] })}>{t("grammar.clearLessons")}</Button>
        </p>
      )}

      {confirming ? (
        <div className={styles.confirm} role="group">
          <p>{t("grammar.resetConfirm")}</p>
          <Button
            variant="danger"
            onClick={() => {
              resetProgress();
              setConfirming(false);
            }}
          >
            {t("practice.resetYes")}
          </Button>
          <Button onClick={() => setConfirming(false)}>{t("common.cancel")}</Button>
        </div>
      ) : (
        <div className={styles.reset}>
          <Button variant="danger" onClick={() => setConfirming(true)}>
            {t("grammar.reset")}
          </Button>
        </div>
      )}

      <div className={practice.startBar}>
        <span className={practice.count} aria-live="polite">
          {selectedCount === 0 ? t("grammar.selectAtLeastOne") : t("grammar.selectedCount", { count: selectedCount })}
        </span>
        <label className="visually-hidden" htmlFor="grammar-quiz-mode">
          {t("practice.quizMode")}
        </label>
        <select
          id="grammar-quiz-mode"
          className={practice.select}
          value={mode}
          onChange={(e) => setMode(e.target.value as GrammarQuizMode)}
        >
          {GRAMMAR_QUIZ_MODES.map((m) => (
            <option key={m} value={m}>
              {t(`grammar.mode.${m}`)}
            </option>
          ))}
        </select>
        <ButtonLink to={`/grammar/quiz?mode=${mode}`} variant="primary" disabled={selectedCount === 0}>
          {t("practice.startQuiz")}
        </ButtonLink>
      </div>
    </>
  );
}
