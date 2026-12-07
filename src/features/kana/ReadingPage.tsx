import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { NotFoundPage } from "../../app/NotFoundPage";
import { Button, ButtonLink } from "../../components/Button";
import { pickLocale } from "../../i18n/pickLocale";
import { useT } from "../../i18n/useT";
import { nextPassage } from "../../lib/reading";
import { useAppState } from "../../lib/storage";
import shared from "../../styles/page.module.css";
import type { ReadingPassage } from "../../types/reading";
import styles from "./ReadingPage.module.css";
import { ReadingSentence } from "./ReadingSentence";
import { useReadingActions } from "./useReadingActions";
import { WithPassages } from "./WithPassages";

export function ReadingPage() {
  const id = useParams().id ?? "";
  return (
    <WithPassages>
      {(passages) => {
        const passage = passages.find((p) => p.id === id);
        if (!passage) return <NotFoundPage />;
        return <Passage key={passage.id} passage={passage} next={nextPassage(passages, passage.id)} />;
      }}
    </WithPassages>
  );
}

function Passage({ passage, next }: { passage: ReadingPassage; next: ReadingPassage | null }) {
  const { t, locale } = useT();
  const { reading } = useAppState();
  const { setRead, setSpacing } = useReadingActions();
  const [allRomaji, setAllRomaji] = useState(false);
  const [allMeanings, setAllMeanings] = useState(false);
  const isRead = passage.id in reading.read;
  const { spacing } = reading;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable]")) return;
      const key = e.key.toLowerCase();
      if (key === "r") setAllRomaji((v) => !v);
      else if (key === "m") setAllMeanings((v) => !v);
      else if (key === "s") setSpacing(!spacing);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setSpacing, spacing]);

  return (
    <>
      <p className={shared.topLinks}>
        <Link to="/kana/reading">← {t("reading.backToList")}</Link>
      </p>
      <p className={styles.level}>{t(`reading.level.${passage.level}`)}</p>
      <h1>{pickLocale(passage.title, locale)}</h1>

      <div className={styles.toolbar}>
        <label className={styles.switch}>
          <input type="checkbox" checked={spacing} onChange={(e) => setSpacing(e.target.checked)} />
          {t("reading.spacing")}
        </label>
        <Button aria-pressed={allRomaji} onClick={() => setAllRomaji((v) => !v)}>
          {t("reading.showAllRomaji")}
        </Button>
        <Button aria-pressed={allMeanings} onClick={() => setAllMeanings((v) => !v)}>
          {t("reading.showAllMeanings")}
        </Button>
      </div>
      <p className={styles.shortcuts}>{t("reading.shortcuts")}</p>

      <ol className={styles.sentences}>
        {passage.sentences.map((sentence, i) => (
          <ReadingSentence
            key={i}
            sentence={sentence}
            n={i + 1}
            spacing={spacing}
            allRomaji={allRomaji}
            allMeanings={allMeanings}
          />
        ))}
      </ol>

      <div className={shared.actions}>
        <Button variant={isRead ? "default" : "primary"} onClick={() => setRead(passage.id, !isRead)}>
          {isRead ? t("reading.markedRead") : t("reading.markRead")}
        </Button>
        {next ? (
          <ButtonLink to={`/kana/reading/${next.id}`}>{t("reading.next")} →</ButtonLink>
        ) : (
          <ButtonLink to="/kana/reading">{t("reading.backToList")}</ButtonLink>
        )}
      </div>
    </>
  );
}
