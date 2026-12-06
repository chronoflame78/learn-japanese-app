import { Link, useNavigate, useParams } from "react-router";
import { NotFoundPage } from "../../app/NotFoundPage";
import { Button } from "../../components/Button";
import { useT } from "../../i18n/useT";
import { kanjiForLesson, parseLesson, type KanjiIndex } from "../../lib/kanji";
import { itemStatus } from "../../lib/progress";
import { useAppState } from "../../lib/storage";
import shared from "../../styles/page.module.css";
import { LESSON_COUNT } from "../../types/kanji";
import { KanjiCard } from "./KanjiCard";
import styles from "./KanjiLessonPage.module.css";
import { useKanjiActions } from "./useKanjiActions";
import { WithKanji } from "./WithKanji";

export function KanjiLessonPage() {
  const lesson = parseLesson(useParams().n);
  if (lesson === null) return <NotFoundPage />;
  return <WithKanji>{(index) => <Lesson key={lesson} index={index} lesson={lesson} />}</WithKanji>;
}

function Lesson({ index, lesson }: { index: KanjiIndex; lesson: number }) {
  const { t } = useT();
  const { progress, kanji } = useAppState();
  const { setSelection } = useKanjiActions();
  const navigate = useNavigate();
  const items = kanjiForLesson(index, lesson);

  const practise = (target: "flashcards" | "quiz") => {
    setSelection({ ...kanji.selection, lessons: [lesson] });
    navigate(target === "quiz" ? "/kanji/quiz?mode=meaning" : "/kanji/flashcards");
  };

  return (
    <>
      <p className={shared.topLinks}>
        <Link to="/kanji">← {t("kanji.backToLessons")}</Link>
      </p>
      <h1>{t("kanji.lesson", { n: lesson })}</h1>
      <nav className={styles.nav} aria-label={t("kanji.lessons")}>
        {lesson > 1 ? <Link to={`/kanji/lesson/${lesson - 1}`}>← {t("kanji.prevLesson")}</Link> : <span />}
        {lesson < LESSON_COUNT ? <Link to={`/kanji/lesson/${lesson + 1}`}>{t("kanji.nextLesson")} →</Link> : <span />}
      </nav>

      {items.length === 0 ? (
        <p>{t("kanji.comingSoon")}</p>
      ) : (
        <>
          <ul className={styles.grid}>
            {items.map((k) => (
              <li key={k.id}>
                <KanjiCard kanji={k} lesson={lesson} status={itemStatus(progress[k.id])} />
              </li>
            ))}
          </ul>
          <div className={styles.practise}>
            <span>{t("kanji.practiseThisLesson")}</span>
            <Button onClick={() => practise("flashcards")}>{t("practice.flashcards")}</Button>
            <Button variant="primary" onClick={() => practise("quiz")}>
              {t("practice.quiz")}
            </Button>
          </div>
        </>
      )}
    </>
  );
}
