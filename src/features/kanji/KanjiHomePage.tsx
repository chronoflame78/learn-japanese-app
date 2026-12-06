import { useState } from "react";
import { Link } from "react-router";
import { Button, ButtonLink } from "../../components/Button";
import { ProgressBar } from "../../components/ProgressBar";
import { useT } from "../../i18n/useT";
import {
  availableKanjiModes,
  itemsForKanjiSelection,
  kanjiForLesson,
  type KanjiIndex,
  type KanjiQuizMode,
} from "../../lib/kanji";
import { countKnown } from "../../lib/progress";
import { useAppState } from "../../lib/storage";
import shared from "../../styles/page.module.css";
import practice from "../../styles/practice.module.css";
import { KANJI_SOURCES, LESSON_COUNT } from "../../types/kanji";
import styles from "./KanjiHomePage.module.css";
import { useKanjiActions } from "./useKanjiActions";
import { WithKanji } from "./WithKanji";

const LESSONS = Array.from({ length: LESSON_COUNT }, (_, i) => i + 1);

export function KanjiHomePage() {
  const { t } = useT();
  return (
    <>
      <h1>{t("nav.kanji")}</h1>
      <p className={shared.lead}>{t("kanji.intro")}</p>
      <WithKanji>{(index) => <LessonList index={index} />}</WithKanji>
    </>
  );
}

function LessonList({ index }: { index: KanjiIndex }) {
  const { t, locale } = useT();
  const { progress, kanji } = useAppState();
  const { setSelection, resetProgress } = useKanjiActions();
  const [mode, setMode] = useState<KanjiQuizMode>("meaning");
  const [confirming, setConfirming] = useState(false);

  const selection = kanji.selection;
  const selected = new Set(selection.lessons.filter((n) => index.lessons.has(n)));
  const selectedCount = selected.size > 0 ? itemsForKanjiSelection(index, selection).items.length : 0;
  const modes = availableKanjiModes(locale);
  const quizMode = modes.includes(mode) ? mode : "meaning";

  const toggleLesson = (n: number) => {
    const next = new Set(selected);
    if (next.has(n)) next.delete(n);
    else next.add(n);
    setSelection({ ...selection, lessons: [...next].sort((a, b) => a - b) });
  };

  return (
    <>
      <fieldset className={styles.filter}>
        <legend>{t("kanji.source.label")}</legend>
        {KANJI_SOURCES.map((source) => (
          <label key={source} className={styles.radio}>
            <input
              type="radio"
              name="kanji-source"
              checked={selection.source === source}
              onChange={() => setSelection({ ...selection, source })}
            />
            {t(`kanji.source.${source}`)}
          </label>
        ))}
      </fieldset>

      <h2 className="visually-hidden">{t("kanji.lessons")}</h2>
      <ul className={styles.lessons}>
        {LESSONS.map((n) => {
          const hasData = index.lessons.has(n);
          const items = hasData ? kanjiForLesson(index, n) : [];
          const known = countKnown(
            items.map((k) => k.id),
            progress,
          );
          return (
            <li key={n} className={`${styles.lesson} ${hasData ? "" : styles.empty}`}>
              <label className={styles.check}>
                <input
                  type="checkbox"
                  checked={selected.has(n)}
                  disabled={!hasData}
                  onChange={() => toggleLesson(n)}
                  aria-label={t("kanji.includeLesson", { n })}
                />
              </label>
              <div className={styles.info}>
                <div className={styles.title}>
                  {hasData ? <Link to={`/kanji/lesson/${n}`}>{t("kanji.lesson", { n })}</Link> : <span>{t("kanji.lesson", { n })}</span>}
                  <span className={styles.meta}>
                    {hasData
                      ? t("kanji.lessonCounts", {
                          book: kanjiForLesson(index, n, "book").length,
                          vocab: kanjiForLesson(index, n, "vocab").length,
                        })
                      : t("kanji.comingSoon")}
                  </span>
                </div>
                {hasData && (
                  <>
                    <span className={styles.meta}>{t("kanji.knownCount", { known, total: items.length })}</span>
                    <ProgressBar value={known} max={items.length} label={t("kanji.lesson", { n })} />
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {confirming ? (
        <div className={styles.confirm} role="group">
          <p>{t("kanji.resetConfirm")}</p>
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
            {t("kanji.reset")}
          </Button>
        </div>
      )}

      <div className={practice.startBar}>
        <span className={practice.count} aria-live="polite">
          {selectedCount === 0 ? t("kanji.selectAtLeastOne") : t("practice.selectedCount", { count: selectedCount })}
        </span>
        <ButtonLink to="/kanji/flashcards" disabled={selectedCount === 0}>
          {t("practice.flashcards")}
        </ButtonLink>
        <label className="visually-hidden" htmlFor="kanji-quiz-mode">
          {t("practice.quizMode")}
        </label>
        <select
          id="kanji-quiz-mode"
          className={practice.select}
          value={quizMode}
          onChange={(e) => setMode(e.target.value as KanjiQuizMode)}
        >
          {modes.map((m) => (
            <option key={m} value={m}>
              {t(`kanji.mode.${m}`)}
            </option>
          ))}
        </select>
        <ButtonLink to={`/kanji/quiz?mode=${quizMode}`} variant="primary" disabled={selectedCount === 0}>
          {t("practice.startQuiz")}
        </ButtonLink>
      </div>
    </>
  );
}
