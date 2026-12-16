import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Button } from "../../components/Button";
import { ChoiceButton, type ChoiceState } from "../../components/ChoiceButton";
import { FuriganaText } from "../../components/FuriganaText";
import { ProgressBar } from "../../components/ProgressBar";
import { QuizResult } from "../../components/QuizResult";
import { SpeakButton } from "../../components/SpeakButton";
import { pickLocale } from "../../i18n/pickLocale";
import { useT } from "../../i18n/useT";
import { stripFurigana } from "../../lib/furigana";
import {
  BLANK,
  buildBlankQuestions,
  buildMeaningQuestions,
  fillBlank,
  grammarPath,
  itemsForGrammarSelection,
  parseGrammarQuizMode,
  type GrammarLevels,
  type GrammarQuizMode,
} from "../../lib/grammar";
import { createRng } from "../../lib/shuffle";
import { getState, useAppState } from "../../lib/storage";
import shared from "../../styles/page.module.css";
import practice from "../../styles/practice.module.css";
import quiz from "../../styles/quiz.module.css";
import type { Locale } from "../../types/i18n";
import { JLPT_LEVELS, type GrammarPoint } from "../../types/grammar";
import styles from "./Grammar.module.css";
import { useGrammarActions } from "./useGrammarActions";
import { WithGrammar } from "./WithGrammar";

export function GrammarQuizPage() {
  const { t } = useT();
  const [params] = useSearchParams();
  const mode = parseGrammarQuizMode(params.get("mode"));
  const { grammar } = useAppState();
  // Load the selected levels once when the page opens; N5 too, for the fallback.
  const [levels] = useState(() => JLPT_LEVELS.filter((l) => l === "n5" || grammar.selection.levels.includes(l)));
  return (
    <>
      <p className={shared.topLinks}>
        <Link to="/grammar">← {t("grammar.backToLevels")}</Link>
      </p>
      <h1>
        {t("nav.grammar")} · {t(`grammar.mode.${mode}`)}
      </h1>
      <WithGrammar levels={levels}>{(loaded) => <Quiz key={mode} loaded={loaded} mode={mode} />}</WithGrammar>
    </>
  );
}

/** One question of either mode, reduced to what the screen needs. */
interface Question {
  point: GrammarPoint;
  /** Option labels; `correct` is the index of the right one. */
  options: string[];
  correct: number;
  /** Fill-in-the-blank: the sentence (with ＿＿), its filled form and translation. */
  blank?: { ja: string; filled: string; meaning: string };
}

interface Session {
  questions: Question[];
  index: number;
  results: boolean[];
  usedFallback: boolean;
}

function newSession(loaded: GrammarLevels, mode: GrammarQuizMode, locale: Locale, pool?: GrammarPoint[]): Session {
  const state = getState();
  const selected = pool ? { items: pool, usedFallback: false } : itemsForGrammarSelection(loaded, state.grammar.selection);
  const rng = createRng(Date.now());
  const questions: Question[] =
    mode === "blank"
      ? buildBlankQuestions(selected.items, state.progress, rng).map(({ point, question, options }) => ({
          point,
          options,
          correct: options.indexOf(question.answer),
          blank: { ja: question.ja, filled: fillBlank(question), meaning: pickLocale(question.meaning, locale) },
        }))
      : buildMeaningQuestions(
          selected.items,
          Object.values(loaded).flat(),
          state.progress,
          rng,
          locale,
        ).map(({ item, choices }) => ({
          point: item,
          options: choices.map((c) => pickLocale(c.meaning, locale)),
          correct: choices.findIndex((c) => c.id === item.id),
        }));
  return { questions, index: 0, results: [], usedFallback: selected.usedFallback };
}

function Quiz({ loaded, mode }: { loaded: GrammarLevels; mode: GrammarQuizMode }) {
  const { t, locale } = useT();
  const { grammar } = useAppState();
  const { record, setFurigana } = useGrammarActions();
  const [session, setSession] = useState(() => newSession(loaded, mode, locale));
  const [picked, setPicked] = useState<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const question = session.questions[session.index];
  const total = session.questions.length;
  const answered = session.results.length > session.index;
  const lastCorrect = session.results[session.index];
  const finished = session.index >= total;

  const choose = useCallback(
    (choice: number) => {
      if (!question || answered) return;
      const correct = choice === question.correct;
      setPicked(choice);
      record(question.point.id, correct);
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
      if (!answered && n >= 1 && n <= question.options.length) {
        choose(n - 1);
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

  const choiceState = (i: number): ChoiceState => {
    if (!answered || !question) return "idle";
    if (i === question.correct) return "correct";
    if (picked === i) return "wrong";
    return "dimmed";
  };

  const missed = session.questions.filter((_, i) => session.results[i] === false).map((q) => q.point);
  const uniqueMissed = [...new Map(missed.map((p) => [p.id, p])).values()];
  const score = session.results.filter(Boolean).length;
  const gap = (
    <span className={styles.blank}>
      <span className="visually-hidden">{t("grammar.blank")}</span>
    </span>
  );

  return (
    <>
      {session.usedFallback && <p className={shared.notice}>{t("grammar.selectionFallback")}</p>}
      <div ref={stageRef} className={`${practice.stage} ${quiz.stageWide}`}>
        {finished || !question ? (
          <QuizResult
            score={score}
            total={total}
            missed={uniqueMissed.map((p) => ({ id: p.id, primary: p.pattern, secondary: pickLocale(p.meaning, locale) }))}
            backTo="/grammar"
            backLabel={t("grammar.backToLevels")}
            onRetryMissed={() => setSession(newSession(loaded, mode, locale, uniqueMissed))}
            onNewQuiz={() => setSession(newSession(loaded, mode, locale))}
          />
        ) : (
          <>
            <div className={practice.header}>
              <div className={practice.headerRow}>
                <span>{t("practice.question", { n: session.index + 1, total })}</span>
                {question.blank && (
                  <label className={styles.switch}>
                    <input type="checkbox" checked={grammar.furigana} onChange={(e) => setFurigana(e.target.checked)} />
                    {t("grammar.furigana")}
                  </label>
                )}
              </div>
              <ProgressBar value={session.results.length} max={total} label={t("practice.quiz")} />
            </div>

            {question.blank ? (
              <>
                <p className={practice.prompt}>{t("grammar.whichFits")}</p>
                <FuriganaText
                  text={answered ? question.blank.filled : question.blank.ja}
                  furigana={grammar.furigana}
                  marker={BLANK}
                  gap={gap}
                  className={styles.quizSentence}
                />
              </>
            ) : (
              <>
                <p className={practice.prompt}>{t("grammar.whichMeaning")}</p>
                <span className={styles.quizPattern} lang="ja">
                  {question.point.pattern}
                </span>
              </>
            )}

            <ul className={quiz.choices}>
              {question.options.map((option, i) => (
                <li key={`${i}-${option}`}>
                  <ChoiceButton
                    shortcut={String(i + 1)}
                    state={choiceState(i)}
                    disabled={answered}
                    lang={question.blank ? "ja" : undefined}
                    onClick={() => choose(i)}
                  >
                    <span className={styles.choiceText}>{option}</span>
                  </ChoiceButton>
                </li>
              ))}
            </ul>

            <div
              className={`${practice.feedback} ${answered ? (lastCorrect ? practice.right : practice.wrongText) : ""}`}
              aria-live="polite"
            >
              {answered && (
                <>
                  <p className={styles.feedbackLine}>
                    {lastCorrect
                      ? `✓ ${t("practice.correct")}`
                      : `✗ ${t("grammar.incorrect", { answer: question.options[question.correct] ?? "" })}`}
                  </p>
                  {question.blank && <p className={styles.feedbackMeaning}>{question.blank.meaning}</p>}
                </>
              )}
            </div>

            {answered && (
              <div className={practice.row}>
                {question.blank && <SpeakButton text={stripFurigana(question.blank.filled)} />}
                <Link to={grammarPath(question.point)}>
                  <span lang="ja">{question.point.pattern}</span> — {t("grammar.seePoint")}
                </Link>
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
