import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { NotFoundPage } from "../../app/NotFoundPage";
import { Button } from "../../components/Button";
import { ChoiceButton, type ChoiceState } from "../../components/ChoiceButton";
import { ProgressBar } from "../../components/ProgressBar";
import { SpeakButton } from "../../components/SpeakButton";
import { useT } from "../../i18n/useT";
import { KANA, isKanaScript, itemsForSelection } from "../../lib/kana";
import {
  KANA_CHOICES,
  buildQuestions,
  checkTypedAnswer,
  parseQuizMode,
  type QuizMode,
  type QuizQuestion,
} from "../../lib/quiz";
import { createRng } from "../../lib/shuffle";
import { getState } from "../../lib/storage";
import type { Kana, KanaScript } from "../../types/kana";
import shared from "../../styles/page.module.css";
import practice from "../../styles/practice.module.css";
import { QuizResult } from "../../components/QuizResult";
import styles from "../../styles/quiz.module.css";
import { useKanaActions } from "./useKanaActions";

export function QuizPage() {
  const { script } = useParams();
  const [params] = useSearchParams();
  if (!isKanaScript(script)) return <NotFoundPage />;
  const mode = parseQuizMode(params.get("mode"));
  return <Quiz key={`${script}-${mode}`} script={script} mode={mode} />;
}

interface Session {
  questions: QuizQuestion<Kana>[];
  index: number;
  /** Per answered question: was it right? */
  results: boolean[];
  usedFallback: boolean;
}

function newSession(script: KanaScript, mode: QuizMode, pool?: Kana[]): Session {
  const state = getState();
  const selected = pool ? { items: pool, usedFallback: false } : itemsForSelection(script, state.kana.selection[script]);
  return {
    questions: buildQuestions(
      selected.items,
      KANA[script],
      state.progress,
      createRng(Date.now()),
      mode === "typing" ? null : KANA_CHOICES,
    ),
    index: 0,
    results: [],
    usedFallback: selected.usedFallback,
  };
}

const MODE_LABEL = {
  "choice-romaji": "kana.mode.choiceRomaji",
  "choice-kana": "kana.mode.choiceKana",
  typing: "kana.mode.typing",
} as const;

function Quiz({ script, mode }: { script: KanaScript; mode: QuizMode }) {
  const { t } = useT();
  const { record } = useKanaActions();
  const [session, setSession] = useState(() => newSession(script, mode));
  const [picked, setPicked] = useState<Kana | null>(null);
  const [typed, setTyped] = useState("");
  const stageRef = useRef<HTMLDivElement>(null);

  const question = session.questions[session.index];
  const total = session.questions.length;
  const answered = session.results.length > session.index;
  const lastCorrect = session.results[session.index];
  const finished = session.index >= total;

  const submit = useCallback(
    (correct: boolean) => {
      if (!question || answered) return;
      record(question.item.id, correct);
      setSession((s) => ({ ...s, results: [...s.results, correct] }));
    },
    [answered, question, record],
  );

  const choose = useCallback(
    (choice: Kana) => {
      if (!question || answered) return;
      setPicked(choice);
      submit(choice.id === question.item.id);
    },
    [answered, question, submit],
  );

  const next = useCallback(() => {
    setPicked(null);
    setTyped("");
    setSession((s) => ({ ...s, index: s.index + 1 }));
  }, []);

  // Keyboard: 1–4 choose, Enter continues (typing mode handles Enter in its form).
  useEffect(() => {
    if (mode === "typing") return;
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
  }, [answered, choose, mode, next, question]);

  // Move focus to the new question (or the result heading).
  useEffect(() => {
    const target = stageRef.current?.querySelector<HTMLElement>("input, ul button, #quiz-result");
    target?.focus();
  }, [session.index, session.questions]);

  const onTypedSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!question) return;
    if (answered) next();
    else if (typed.trim() !== "") submit(checkTypedAnswer(question.item, typed));
  };

  const choiceState = (choice: Kana): ChoiceState => {
    if (!answered || !question) return "idle";
    if (choice.id === question.item.id) return "correct";
    if (picked?.id === choice.id) return "wrong";
    return "dimmed";
  };

  const missed = session.questions.filter((_, i) => session.results[i] === false).map((q) => q.item);
  const score = session.results.filter(Boolean).length;

  return (
    <>
      <p className={shared.topLinks}>
        <Link to={`/kana/${script}`}>← {t(`kana.${script}`)}</Link>
      </p>
      <h1>
        {t(`kana.${script}`)} · {t(MODE_LABEL[mode])}
      </h1>
      {session.usedFallback && <p className={shared.notice}>{t("kana.selectionFallback")}</p>}

      <div ref={stageRef} className={`${practice.stage} ${styles.stageWide}`}>
        {finished || !question ? (
          <QuizResult
            score={score}
            total={total}
            missed={missed.map((k) => ({ id: k.id, primary: k.kana, secondary: k.romaji }))}
            backTo={`/kana/${script}`}
            backLabel={t("kana.backToChart")}
            onRetryMissed={() => setSession(newSession(script, mode, missed))}
            onNewQuiz={() => setSession(newSession(script, mode))}
          />
        ) : (
          <>
            <div className={practice.header}>
              <div className={practice.headerRow}>
                <span>{t("practice.question", { n: session.index + 1, total })}</span>
              </div>
              <ProgressBar value={session.results.length} max={total} label={t("practice.quiz")} />
            </div>

            {mode === "choice-kana" ? (
              <>
                <p className={practice.prompt}>{t("kana.whichKana", { romaji: question.item.romaji })}</p>
                <span className={practice.bigRomaji}>{question.item.romaji}</span>
              </>
            ) : (
              <>
                <p className={practice.prompt}>{mode === "typing" ? t("kana.typeRomaji") : t("kana.whichRomaji")}</p>
                <span className={practice.bigKana} lang="ja">
                  {question.item.kana}
                </span>
              </>
            )}

            {mode === "typing" ? (
              <form className={styles.form} onSubmit={onTypedSubmit}>
                <label htmlFor="quiz-answer" className="visually-hidden">
                  {t("kana.answerLabel")}
                </label>
                <input
                  id="quiz-answer"
                  className={[styles.input, answered && (lastCorrect ? styles.inputRight : styles.inputWrong)]
                    .filter(Boolean)
                    .join(" ")}
                  value={typed}
                  onChange={(e) => !answered && setTyped(e.target.value)}
                  readOnly={answered}
                  autoComplete="off"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  inputMode="text"
                  enterKeyHint={answered ? "next" : "done"}
                />
                <Button type="submit" variant="primary">
                  {answered ? t("practice.next") : t("kana.check")}
                </Button>
              </form>
            ) : (
              <ul className={styles.choices}>
                {question.choices.map((choice, i) => (
                  <li key={choice.id}>
                    <ChoiceButton
                      shortcut={String(i + 1)}
                      state={choiceState(choice)}
                      disabled={answered}
                      lang={mode === "choice-kana" ? "ja" : undefined}
                      onClick={() => choose(choice)}
                    >
                      {mode === "choice-kana" ? choice.kana : choice.romaji}
                    </ChoiceButton>
                  </li>
                ))}
              </ul>
            )}

            <p
              className={`${practice.feedback} ${answered ? (lastCorrect ? practice.right : practice.wrongText) : ""}`}
              aria-live="polite"
            >
              {answered &&
                (lastCorrect
                  ? `✓ ${t("practice.correct")}`
                  : `✗ ${t("kana.incorrect", { kana: question.item.kana, romaji: question.item.romaji })}`)}
            </p>

            {answered && (
              <div className={practice.row}>
                <SpeakButton text={question.item.kana} />
                {mode !== "typing" && (
                  <div className={styles.next}>
                    <Button variant="primary" onClick={next} autoFocus>
                      {session.index + 1 >= total ? t("practice.seeResults") : t("practice.next")}
                    </Button>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
