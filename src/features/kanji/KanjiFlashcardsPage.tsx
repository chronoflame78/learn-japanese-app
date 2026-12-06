import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { Button, ButtonLink } from "../../components/Button";
import { ProgressBar } from "../../components/ProgressBar";
import { Ruby } from "../../components/Ruby";
import { SpeakButton } from "../../components/SpeakButton";
import { pickLocale } from "../../i18n/pickLocale";
import { useT } from "../../i18n/useT";
import { itemsForKanjiSelection, type KanjiIndex } from "../../lib/kanji";
import { createRng, shuffle } from "../../lib/shuffle";
import { getState } from "../../lib/storage";
import cards from "../../styles/flashcards.module.css";
import shared from "../../styles/page.module.css";
import practice from "../../styles/practice.module.css";
import type { Kanji } from "../../types/kanji";
import styles from "./KanjiPractice.module.css";
import { HanViet, Readings } from "./Readings";
import { useKanjiActions } from "./useKanjiActions";
import { WithKanji } from "./WithKanji";

/** A card marked "Again" comes back after this many other cards. */
const REQUEUE_GAP = 3;

export function KanjiFlashcardsPage() {
  const { t } = useT();
  return (
    <>
      <p className={shared.topLinks}>
        <Link to="/kanji">← {t("kanji.backToLessons")}</Link>
      </p>
      <h1>
        {t("nav.kanji")} · {t("practice.flashcards")}
      </h1>
      <WithKanji>{(index) => <Flashcards index={index} />}</WithKanji>
    </>
  );
}

interface Deck {
  queue: Kanji[];
  total: number;
  again: number;
  usedFallback: boolean;
}

function newDeck(index: KanjiIndex): Deck {
  const { items, usedFallback } = itemsForKanjiSelection(index, getState().kanji.selection);
  return { queue: shuffle(items, createRng(Date.now())), total: items.length, again: 0, usedFallback };
}

function isInteractive(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && ["INPUT", "SELECT", "TEXTAREA", "BUTTON", "A"].includes(target.tagName);
}

function Flashcards({ index }: { index: KanjiIndex }) {
  const { t, locale } = useT();
  const { record } = useKanjiActions();
  const [deck, setDeck] = useState(() => newDeck(index));
  const [flipped, setFlipped] = useState(false);
  const current = deck.queue[0];

  const answer = useCallback(
    (gotIt: boolean) => {
      if (!current) return;
      record(current.id, gotIt);
      setDeck((d) => {
        const rest = d.queue.slice(1);
        if (gotIt) return { ...d, queue: rest };
        const at = Math.min(REQUEUE_GAP, rest.length);
        return { ...d, queue: [...rest.slice(0, at), current, ...rest.slice(at)], again: d.again + 1 };
      });
      setFlipped(false);
    },
    [current, record],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isInteractive(e.target) || !current) return;
      if (!flipped && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        setFlipped(true);
      } else if (flipped && (e.key === "1" || e.key === "ArrowLeft")) {
        answer(false);
      } else if (flipped && (e.key === "2" || e.key === "ArrowRight")) {
        answer(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [answer, current, flipped]);

  const example = current?.examples[0];

  return (
    <>
      {deck.usedFallback && <p className={shared.notice}>{t("kanji.selectionFallback")}</p>}
      {current ? (
        <div className={practice.stage}>
          <div className={practice.header}>
            <div className={practice.headerRow}>
              <span>{t("practice.remaining", { count: deck.queue.length })}</span>
            </div>
            <ProgressBar value={deck.total - deck.queue.length} max={deck.total} label={t("practice.flashcards")} />
          </div>

          <button
            type="button"
            key={`${current.id}-${deck.queue.length}`}
            className={cards.card}
            onClick={() => setFlipped(true)}
            disabled={flipped}
            aria-label={flipped ? undefined : `${current.kanji} — ${t("practice.flip")}`}
          >
            <span className={practice.bigKana} lang="ja">
              {current.kanji}
            </span>
            {flipped ? (
              <span className={styles.back}>
                <span className={styles.meaning}>{pickLocale(current.meaning, locale)}</span>
                <dl className={styles.readings}>
                  {locale === "vi" && (
                    <>
                      <dt>{t("kanji.hanViet")}</dt>
                      <dd>
                        <HanViet values={current.hanViet} />
                      </dd>
                    </>
                  )}
                  <dt>{t("kanji.onyomi")}</dt>
                  <dd>
                    <Readings readings={current.onyomi} />
                  </dd>
                  <dt>{t("kanji.kunyomi")}</dt>
                  <dd>
                    <Readings readings={current.kunyomi} />
                  </dd>
                </dl>
                {example && (
                  <span className={styles.word}>
                    <Ruby word={example.word} reading={example.reading} /> · {pickLocale(example.meaning, locale)}
                  </span>
                )}
              </span>
            ) : (
              <span className={practice.hint}>{t("practice.flipHint")}</span>
            )}
          </button>

          {flipped && (
            <>
              {example && (
                <div className={`${practice.row} ${cards.tools}`}>
                  <SpeakButton text={example.reading} />
                </div>
              )}
              <div className={cards.buttons}>
                <Button onClick={() => answer(false)}>1 · {t("practice.again")}</Button>
                <Button variant="primary" onClick={() => answer(true)} autoFocus>
                  2 · {t("practice.gotIt")}
                </Button>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className={practice.stage}>
          <h2>{t("practice.flashcardsDone")}</h2>
          <p>{t("practice.flashcardsSummary", { total: deck.total, again: deck.again })}</p>
          <div className={shared.actions}>
            <Button variant="primary" onClick={() => setDeck(newDeck(index))}>
              {t("practice.practiseAgain")}
            </Button>
            <ButtonLink to="/kanji">{t("kanji.backToLessons")}</ButtonLink>
          </div>
        </div>
      )}
    </>
  );
}
