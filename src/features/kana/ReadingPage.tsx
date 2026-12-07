import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { NotFoundPage } from "../../app/NotFoundPage";
import { Button, ButtonLink } from "../../components/Button";
import { pickLocale } from "../../i18n/pickLocale";
import { useT } from "../../i18n/useT";
import { hasWritten, nextPassage } from "../../lib/reading";
import { useAppState } from "../../lib/storage";
import shared from "../../styles/page.module.css";
import type { ReadingPassage } from "../../types/reading";
import styles from "./ReadingPage.module.css";
import { ReadingText } from "./ReadingText";
import { SentencePanel } from "./SentencePanel";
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

function toggled<T>(set: ReadonlySet<T>, value: T): Set<T> {
  const next = new Set(set);
  if (!next.delete(value)) next.add(value);
  return next;
}

function Passage({ passage, next }: { passage: ReadingPassage; next: ReadingPassage | null }) {
  const { t, locale } = useT();
  const { reading } = useAppState();
  const { setRead, setSpacing } = useReadingActions();
  const [allRomaji, setAllRomaji] = useState(false);
  const [allMeanings, setAllMeanings] = useState(false);
  const [words, setWords] = useState<ReadonlySet<string>>(new Set());
  const [selected, setSelected] = useState<number | null>(null);
  const [romajiShown, setRomajiShown] = useState<ReadonlySet<number>>(new Set());
  const [meaningShown, setMeaningShown] = useState<ReadonlySet<number>>(new Set());
  const canKanji = hasWritten(passage);
  const [kanjiView, setKanjiView] = useState(false);
  const kanji = canKanji && kanjiView;
  const isRead = passage.id in reading.read;
  const { spacing } = reading;
  const last = passage.sentences.length - 1;

  const move = (delta: -1 | 1) =>
    setSelected((s) => (s === null ? 0 : Math.min(last, Math.max(0, s + delta))));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable]")) return;
      const key = e.key.toLowerCase();
      if (key === "r") setAllRomaji((v) => !v);
      else if (key === "m") setAllMeanings((v) => !v);
      else if (key === "s") setSpacing(!spacing);
      else if (key === "k") setKanjiView((v) => !v);
      else if (key === "arrowleft" || key === "arrowright") {
        const delta = key === "arrowleft" ? -1 : 1;
        setSelected((s) => (s === null ? 0 : Math.min(last, Math.max(0, s + delta))));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setSpacing, spacing, last]);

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
        {canKanji && (
          <Button aria-pressed={kanji} onClick={() => setKanjiView((v) => !v)}>
            {t("reading.kanjiView")}
          </Button>
        )}
        <Button aria-pressed={allRomaji} onClick={() => setAllRomaji((v) => !v)}>
          {t(kanji ? "reading.showAllFurigana" : "reading.showAllRomaji")}
        </Button>
        <Button aria-pressed={allMeanings} onClick={() => setAllMeanings((v) => !v)}>
          {t("reading.showAllMeanings")}
        </Button>
      </div>
      <p className={styles.shortcuts}>{t("reading.shortcuts")}</p>

      <ReadingText
        sentences={passage.sentences}
        spacing={spacing}
        allRomaji={allRomaji}
        kanji={kanji}
        revealed={words}
        selected={selected}
        onWord={(s, i) => setWords((w) => toggled(w, `${s}:${i}`))}
        onSelect={setSelected}
      />

      {allMeanings && (
        <p className={styles.meanings} lang={locale}>
          {passage.sentences.map((s) => pickLocale(s.meaning, locale)).join(" ")}
        </p>
      )}

      <SentencePanel
        sentences={passage.sentences}
        selected={selected}
        showRomaji={selected !== null && romajiShown.has(selected)}
        showMeaning={selected !== null && meaningShown.has(selected)}
        onToggleRomaji={() => selected !== null && setRomajiShown((r) => toggled(r, selected))}
        onToggleMeaning={() => selected !== null && setMeaningShown((m) => toggled(m, selected))}
        onMove={move}
      />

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
