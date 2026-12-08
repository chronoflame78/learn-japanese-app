import { Link, useParams } from "react-router";
import { NotFoundPage } from "../../app/NotFoundPage";
import { Ruby } from "../../components/Ruby";
import { SpeakButton } from "../../components/SpeakButton";
import { StrokeOrder } from "../../components/StrokeOrder";
import { pickLocale } from "../../i18n/pickLocale";
import { useT } from "../../i18n/useT";
import { firstLesson, kanjiForLesson, kanjiPath, type KanjiIndex } from "../../lib/kanji";
import { loadKanjiStrokes } from "../../lib/strokes";
import shared from "../../styles/page.module.css";
import type { Kanji } from "../../types/kanji";
import styles from "./KanjiDetailPage.module.css";
import { ReadingRow } from "./ReadingRow";
import { HanViet } from "./Readings";
import { WithKanji } from "./WithKanji";

export function KanjiDetailPage() {
  const char = useParams().kanji ?? "";
  return (
    <WithKanji>
      {(index) => {
        const k = index.byChar.get(char);
        return k ? <Detail key={k.id} index={index} k={k} /> : <NotFoundPage />;
      }}
    </WithKanji>
  );
}

function Detail({ index, k }: { index: KanjiIndex; k: Kanji }) {
  const { t, locale } = useT();
  const lesson = firstLesson(k);
  const siblings = kanjiForLesson(index, lesson);
  const at = siblings.findIndex((s) => s.id === k.id);
  const prev = at > 0 ? siblings[at - 1] : undefined;
  const next = at >= 0 && at < siblings.length - 1 ? siblings[at + 1] : undefined;

  return (
    <>
      <p className={shared.topLinks}>
        <Link to={`/kanji/lesson/${lesson}`}>← {t("kanji.lesson", { n: lesson })}</Link>
      </p>
      <h1 className="visually-hidden">
        {k.kanji} — {pickLocale(k.meaning, locale)}
      </h1>
      <div className={styles.layout}>
        <div>
          <StrokeOrder text={k.kanji} load={loadKanjiStrokes} />
        </div>
        <div>
          <dl className={styles.facts}>
            <dt>{t("kanji.meaning")}</dt>
            <dd className={styles.meaning}>{pickLocale(k.meaning, locale)}</dd>
            {locale === "vi" && (
              <>
                <dt>{t("kanji.hanViet")}</dt>
                <dd>
                  <HanViet values={k.hanViet} />
                </dd>
              </>
            )}
            <dt>{t("kanji.onyomi")}</dt>
            <dd>
              <ReadingRow readings={k.onyomi} />
            </dd>
            <dt>{t("kanji.kunyomi")}</dt>
            <dd>
              <ReadingRow readings={k.kunyomi} />
            </dd>
            <dt>{t("kanji.strokeCountLabel")}</dt>
            <dd>{t("kanji.strokes", { n: k.strokeCount })}</dd>
          </dl>
          <p className={styles.sources}>
            {k.sources.book && (
              <Link to={`/kanji/lesson/${k.sources.book}`}>{t("kanji.sourceBook", { n: k.sources.book })}</Link>
            )}
            {k.sources.vocab && (
              <Link to={`/kanji/lesson/${k.sources.vocab}`}>{t("kanji.sourceVocab", { n: k.sources.vocab })}</Link>
            )}
          </p>

          <h2>{t("kanji.examples")}</h2>
          <ul className={styles.examples}>
            {k.examples.map((e) => (
              <li key={e.word} className={styles.example}>
                <span className={styles.word}>
                  <Ruby word={e.word} reading={e.reading} />
                </span>
                <span className={styles.exampleMeaning}>{pickLocale(e.meaning, locale)}</span>
                <SpeakButton text={e.reading} />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <nav className={styles.nav} aria-label={t("kanji.lesson", { n: lesson })}>
        {prev ? (
          <Link to={kanjiPath(prev)}>
            ← {t("kanji.prevKanji")} <span lang="ja">{prev.kanji}</span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link to={kanjiPath(next)}>
            {t("kanji.nextKanji")} <span lang="ja">{next.kanji}</span> →
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </>
  );
}
