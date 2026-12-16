import { Link, useParams } from "react-router";
import { NotFoundPage } from "../../app/NotFoundPage";
import { FuriganaText } from "../../components/FuriganaText";
import { SpeakButton } from "../../components/SpeakButton";
import { GRAMMAR_SUMMARY } from "../../data/grammar/index";
import { pickLocale } from "../../i18n/pickLocale";
import { useT } from "../../i18n/useT";
import { stripFurigana } from "../../lib/furigana";
import { grammarPath, idFromSlug, levelOfId, orderedPoints, type GrammarLevels } from "../../lib/grammar";
import { useAppState } from "../../lib/storage";
import shared from "../../styles/page.module.css";
import { JLPT_LEVELS, type ExplanationLength, type GrammarPoint, type JlptLevel } from "../../types/grammar";
import styles from "./Grammar.module.css";
import { useGrammarActions } from "./useGrammarActions";
import { WithGrammar } from "./WithGrammar";

export function GrammarPointPage() {
  const id = idFromSlug(useParams().id);
  const level = id ? levelOfId(GRAMMAR_SUMMARY, id) : null;
  if (!id || !level) return <NotFoundPage />;
  return (
    <WithGrammar key={id} levels={[level]}>
      {(loaded) => {
        const point = loaded[level]?.find((p) => p.id === id);
        if (!point) return <NotFoundPage />;
        // Then load every level a related point lives in (already cached when the same).
        return (
          <WithGrammar levels={levelsFor(point)}>
            {(withRelated) => <Point point={point} loaded={withRelated} />}
          </WithGrammar>
        );
      }}
    </WithGrammar>
  );
}

function levelsFor(point: GrammarPoint): JlptLevel[] {
  const levels = new Set<JlptLevel>([point.level]);
  for (const id of point.related ?? []) {
    const level = levelOfId(GRAMMAR_SUMMARY, id);
    if (level) levels.add(level);
  }
  return JLPT_LEVELS.filter((l) => levels.has(l));
}

function Point({ point, loaded }: { point: GrammarPoint; loaded: GrammarLevels }) {
  const { t, locale } = useT();
  const { grammar } = useAppState();
  const { setFurigana, setExplanation } = useGrammarActions();
  const levelName = t(`grammar.level.${point.level}`);

  const siblings = orderedPoints(point.level, loaded[point.level] ?? []);
  const at = siblings.findIndex((p) => p.id === point.id);
  const prev = at > 0 ? siblings[at - 1] : undefined;
  const next = at >= 0 && at < siblings.length - 1 ? siblings[at + 1] : undefined;
  const byId = new Map(Object.values(loaded).flatMap((points) => points.map((p) => [p.id, p] as const)));
  const related = (point.related ?? []).flatMap((id) => byId.get(id) ?? []);
  const paragraphs = pickLocale(point.explanation[grammar.explanation], locale).split(/\n\s*\n/);

  return (
    <>
      <p className={shared.topLinks}>
        <Link to={`/grammar/${point.level}`}>← {t("grammar.backToLevel", { level: levelName })}</Link>
      </p>
      <h1 className={styles.heading}>
        <span lang="ja">{point.pattern}</span>
      </h1>
      <p className={styles.tags}>
        <span className={styles.tag}>{levelName}</span>
        {point.mnnLesson !== undefined && (
          <span className={styles.tag}>{t("grammar.mnnLesson", { n: point.mnnLesson })}</span>
        )}
      </p>

      <dl className={styles.facts}>
        <dt>{t("grammar.meaning")}</dt>
        <dd className={styles.meaning}>{pickLocale(point.meaning, locale)}</dd>
        <dt>{t("grammar.connection")}</dt>
        <dd>{pickLocale(point.connection, locale)}</dd>
      </dl>

      <section className={styles.section} aria-labelledby="grammar-explanation">
        <div className={styles.sectionHeader}>
          <h2 id="grammar-explanation">{t("grammar.explanation")}</h2>
          <div className={styles.segmented} role="group" aria-label={t("grammar.explanationLength")}>
            {(["short", "long"] as ExplanationLength[]).map((length) => (
              <button
                key={length}
                type="button"
                aria-pressed={grammar.explanation === length}
                onClick={() => setExplanation(length)}
              >
                {t(`grammar.${length}`)}
              </button>
            ))}
          </div>
        </div>
        {paragraphs.map((text, i) => (
          <p key={i} className={styles.paragraph}>
            {text}
          </p>
        ))}
      </section>

      <section className={styles.section} aria-labelledby="grammar-examples">
        <div className={styles.sectionHeader}>
          <h2 id="grammar-examples">{t("grammar.examples")}</h2>
          <label className={styles.switch}>
            <input type="checkbox" checked={grammar.furigana} onChange={(e) => setFurigana(e.target.checked)} />
            {t("grammar.furigana")}
          </label>
        </div>
        <ul className={styles.examples}>
          {point.examples.map((example, i) => (
            <li key={i} className={styles.example}>
              <div className={styles.exampleText}>
                <FuriganaText text={example.ja} furigana={grammar.furigana} className={styles.sentence} />
                <span className={styles.translation}>{pickLocale(example.meaning, locale)}</span>
              </div>
              <SpeakButton text={stripFurigana(example.ja)} />
            </li>
          ))}
        </ul>
      </section>

      {related.length > 0 && (
        <section className={styles.section} aria-labelledby="grammar-related">
          <h2 id="grammar-related">{t("grammar.related")}</h2>
          <ul className={styles.related}>
            {related.map((p) => (
              <li key={p.id}>
                <Link to={grammarPath(p)}>
                  <span lang="ja">{p.pattern}</span> — {pickLocale(p.meaning, locale)}
                  {p.level !== point.level && ` (${t(`grammar.level.${p.level}`)})`}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav className={styles.pager} aria-label={levelName}>
        {prev ? (
          <Link to={grammarPath(prev)}>
            ← {t("grammar.prevPoint")}: <span lang="ja">{prev.pattern}</span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link to={grammarPath(next)}>
            {t("grammar.nextPoint")}: <span lang="ja">{next.pattern}</span> →
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </>
  );
}
