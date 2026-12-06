import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Button } from "../../components/Button";
import { ChoiceButton, type ChoiceState } from "../../components/ChoiceButton";
import { ProgressBar } from "../../components/ProgressBar";
import { QuizResult } from "../../components/QuizResult";
import { SpeakButton } from "../../components/SpeakButton";
import { pickLocale } from "../../i18n/pickLocale";
import { useT } from "../../i18n/useT";
import {
  itemsForKanjiSelection,
  kanjiChoices,
  parseKanjiQuizMode,
  quizWord,
  type KanjiIndex,
  type KanjiQuizMode,
} from "../../lib/kanji";
import { buildQuestions, type QuizQuestion } from "../../lib/quiz";
import { createRng } from "../../lib/shuffle";
import { getState } from "../../lib/storage";
import shared from "../../styles/page.module.css";
import practice from "../../styles/practice.module.css";
import quiz from "../../styles/quiz.module.css";
import type { Locale } from "../../types/i18n";
import type { Kanji } from "../../types/kanji";
import styles from "./KanjiPractice.module.css";
import { useKanjiActions } from "./useKanjiActions";
import { WithKanji } from "./WithKanji";

export function KanjiQuizPage() {
  const { t, locale } = useT();
  const [params] = useSearchParams();
  const mode = parseKanjiQuizMode(params.get("mode"), locale);
  return (
    <>
      <p className={shared.topLinks}>
        <Link to="/kanji">← {t("kanji.backToLessons")}</Link>
      </p>
      <h1>
        {t("nav.kanji")} · {t(`kanji.mode.${mode}`)}
      </h1>
      <WithKanji>{(index) => <Quiz key={mode} index={index} mode={mode} />}</WithKanji>
    </>
  );
}

interface Session {
  questions: QuizQuestion<Kanji>[];
  index: number;
  results: boolean[];
  usedFallback: boolean;
}

function newSession(index: KanjiIndex, mode: KanjiQuizMode, locale: Locale, pool?: Kanji[]): Session {
  const state = getState();
  const selected = pool ? { items: pool, usedFallback: false } : itemsForKanjiSelection(index, state.kanji.selection);
  return {
    questions: buildQuestions(selected.items, index.all, state.progress, createRng(Date.now()), kanjiChoices(mode, locale)),
    index: 0,
    results: [],
    usedFallback: selected.usedFallback,
  };
}

/** The text shown on an answer option (and as the correct answer after a miss). */
function answerText(k: Kanji, mode: KanjiQuizMode, locale: Locale): string {
  switch (mode) {
    case "meaning":
      return pickLocale(k.meaning, locale);
    case "kanji":
      return k.kanji;
    case "reading":
      return quizWord(k)?.reading ?? "";
    case "hanviet":
      return k.hanViet.join(", ");
  }
}

function Quiz({ index, mode }: { index: KanjiIndex; mode: KanjiQuizMode }) {
  const { t, locale } = useT();
  const { record } = useKanjiActions();
  const [session, setSession] = useState(() => newSession(index, mode, locale));
  const [picked, setPicked] = useState<Kanji | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const question = session.questions[session.index];
  const total = session.questions.length;
  const answered = session.results.length > session.index;
  const lastCorrect = session.results[session.index];
  const finished = session.index >= total;

  const choose = useCallback(
    (choice: Kanji) => {
      if (!question || answered) return;
      const correct = choice.id === question.item.id;
      setPicked(choice);
      record(question.item.id, correct);
      setSession((s) => ({ ...s, results: [...s.results, correct] }));
    },
    [answered, question, record],
  );

  const next = useCallback(() => {
    setPicked(null);
    setSession((s) => ({ ...s, index: s.index + 1 }));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!question) return;
      const n = Number(e.key);
      if (!answered && n >= 1 && n <= question.choices.length) {
        const choice = question.choices[n - 1];
        if (choice) choose(choice);
      } else if (answered && e.key === "Enter" && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [answered, choose, next, question]);

  useEffect(() => {
    stageRef.current?.querySelector<HTMLElement>("ul button, #quiz-result")?.focus();
  }, [session.index, session.questions]);

  const choiceState = (choice: Kanji): ChoiceState => {
    if (!answered || !question) return "idle";
    if (choice.id === question.item.id) return "correct";
    if (picked?.id === choice.id) return "wrong";
    return "dimmed";
  };

  const missed = session.questions.filter((_, i) => session.results[i] === false).map((q) => q.item);
  const score = session.results.filter(Boolean).length;
  const word = question ? quizWord(question.item) : undefined;
  const optionLang = mode === "kanji" || mode === "reading" ? "ja" : mode === "hanviet" ? "vi" : undefined;

  return (
    <>
      {session.usedFallback && <p className={shared.notice}>{t("kanji.selectionFallback")}</p>}
      <div ref={stageRef} className={`${practice.stage} ${quiz.stageWide}`}>
        {finished || !question ? (
          <QuizResult
            score={score}
            total={total}
            missed={missed.map((k) => ({ id: k.id, primary: k.kanji, secondary: pickLocale(k.meaning, locale) }))}
            backTo="/kanji"
            backLabel={t("kanji.backToLessons")}
            onRetryMissed={() => setSession(newSession(index, mode, locale, missed))}
            onNewQuiz={() => setSession(newSession(index, mode, locale))}
          />
        ) : (
          <>
            <div className={practice.header}>
              <div className={practice.headerRow}>
                <span>{t("practice.question", { n: session.index + 1, total })}</span>
              </div>
              <ProgressBar value={session.results.length} max={total} label={t("practice.quiz")} />
            </div>

            {mode === "kanji" ? (
              <>
                <p className={practice.prompt}>
                  {t("kanji.whichKanji", { meaning: pickLocale(question.item.meaning, locale) })}
                </p>
                <span className={styles.promptMeaning}>{pickLocale(question.item.meaning, locale)}</span>
              </>
            ) : mode === "reading" ? (
              <>
                <p className={practice.prompt}>{t("kanji.whichReading")}</p>
                <span className={styles.promptWord} lang="ja">
                  {word?.word}
                </span>
              </>
            ) : (
              <>
                <p className={practice.prompt}>
                  {mode === "hanviet" ? t("kanji.whichHanViet") : t("kanji.whichMeaning")}
                </p>
                <span className={practice.bigKana} lang="ja">
                  {question.item.kanji}
                </span>
              </>
            )}

            <ul className={quiz.choices}>
              {question.choices.map((choice, i) => (
                <li key={choice.id}>
                  <ChoiceButton
                    shortcut={String(i + 1)}
                    state={choiceState(choice)}
                    disabled={answered}
                    lang={optionLang}
                    onClick={() => choose(choice)}
                  >
                    <span className={mode === "kanji" ? undefined : styles.choiceText}>
                      {answerText(choice, mode, locale)}
                    </span>
                  </ChoiceButton>
                </li>
              ))}
            </ul>

            <p
              className={`${practice.feedback} ${answered ? (lastCorrect ? practice.right : practice.wrongText) : ""}`}
              aria-live="polite"
            >
              {answered &&
                (lastCorrect
                  ? `✓ ${t("practice.correct")}`
                  : `✗ ${t("kanji.incorrect", { answer: answerText(question.item, mode, locale) })}`)}
            </p>

            {answered && (
              <div className={practice.row}>
                {word && <SpeakButton text={word.reading} />}
                <div className={quiz.next}>
                  <Button variant="primary" onClick={next} autoFocus>
                    {session.index + 1 >= total ? t("practice.seeResults") : t("practice.next")}
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
