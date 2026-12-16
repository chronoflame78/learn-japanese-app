import { Link, useNavigate, useParams } from "react-router";
import { NotFoundPage } from "../../app/NotFoundPage";
import { Button } from "../../components/Button";
import { pickLocale } from "../../i18n/pickLocale";
import { useT } from "../../i18n/useT";
import { grammarPath, groupByLesson, parseLevel, type LessonGroup } from "../../lib/grammar";
import { itemStatus } from "../../lib/progress";
import { useAppState } from "../../lib/storage";
import shared from "../../styles/page.module.css";
import { MNN_LEVELS, type GrammarPoint, type JlptLevel } from "../../types/grammar";
import styles from "./Grammar.module.css";
import { useGrammarActions } from "./useGrammarActions";
import { WithGrammar } from "./WithGrammar";

export function GrammarLevelPage() {
  const level = parseLevel(useParams().level);
  if (level === null) return <NotFoundPage />;
  return (
    <WithGrammar key={level} levels={[level]}>
      {(loaded) => <Level level={level} points={loaded[level] ?? []} />}
    </WithGrammar>
  );
}

function Level({ level, points }: { level: JlptLevel; points: GrammarPoint[] }) {
  const { t } = useT();
  const { grammar } = useAppState();
  const { setSelection } = useGrammarActions();
  const navigate = useNavigate();
  const byLesson = MNN_LEVELS.includes(level);
  const groups: LessonGroup[] = byLesson ? groupByLesson(points) : [{ lesson: null, points }];

  const practise = (lessons: number[]) => {
    setSelection({ ...grammar.selection, levels: [level], lessons });
    navigate("/grammar/quiz?mode=blank");
  };

  return (
    <>
      <p className={shared.topLinks}>
        <Link to="/grammar">← {t("grammar.backToLevels")}</Link>
      </p>
      <h1>
        {t("nav.grammar")} {t(`grammar.level.${level}`)}
      </h1>
      <p className={shared.lead}>
        {t(`grammar.levelHint.${level}`)} · {t("grammar.pointCount", { count: points.length })}
      </p>

      {points.length === 0 ? (
        <p>{t("kanji.comingSoon")}</p>
      ) : (
        <>
          {groups.map((group) => (
            <section key={group.lesson ?? "other"} className={styles.group}>
              {byLesson && (
                <div className={styles.groupHeader}>
                  <h2>{group.lesson === null ? t("grammar.otherGroup") : t("grammar.lesson", { n: group.lesson })}</h2>
                  {group.lesson !== null && (
                    <Button onClick={() => practise([group.lesson ?? 0])}>
                      {t("grammar.practiseThisLesson", { n: group.lesson })}
                    </Button>
                  )}
                </div>
              )}
              <PointList points={group.points} />
            </section>
          ))}
          <div className={styles.practise}>
            <span>{t("grammar.practiseThisLevel")}</span>
            <Button variant="primary" onClick={() => practise([])}>
              {t("practice.quiz")}
            </Button>
          </div>
        </>
      )}
    </>
  );
}

function PointList({ points }: { points: GrammarPoint[] }) {
  const { t, locale } = useT();
  const { progress } = useAppState();
  return (
    <ul className={styles.points}>
      {points.map((p) => {
        const status = itemStatus(progress[p.id]);
        return (
          <li key={p.id}>
            <Link to={grammarPath(p)} className={styles.pointRow}>
              <span className={styles.pattern} lang="ja">
                {p.pattern}
              </span>
              <span className={styles.gloss}>{pickLocale(p.meaning, locale)}</span>
              {status !== "unseen" && <span className={`${styles.dot} ${styles[status]}`} aria-hidden="true" />}
              <span className="visually-hidden">, {t(`practice.status.${status}`)}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
