import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { NotFoundPage } from "../../app/NotFoundPage";
import { Button, ButtonLink } from "../../components/Button";
import { ProgressBar } from "../../components/ProgressBar";
import { SpeakButton } from "../../components/SpeakButton";
import { useT } from "../../i18n/useT";
import { isKanaScript, itemsForSelection } from "../../lib/kana";
import { createRng, shuffle } from "../../lib/shuffle";
import { getState } from "../../lib/storage";
import type { Kana, KanaScript } from "../../types/kana";
import styles from "../../styles/flashcards.module.css";
import shared from "../../styles/page.module.css";
import { KanaDetailDialog } from "./KanaDetailDialog";
import practice from "../../styles/practice.module.css";
import { useKanaActions } from "./useKanaActions";

/** A card marked "Again" comes back after this many other cards. */
const REQUEUE_GAP = 3;

export function FlashcardsPage() {
  const { script } = useParams();
  if (!isKanaScript(script)) return <NotFoundPage />;
  return <Flashcards key={script} script={script} />;
}

interface Deck {
  queue: Kana[];
  total: number;
  again: number;
  usedFallback: boolean;
}

function newDeck(script: KanaScript): Deck {
  const { items, usedFallback } = itemsForSelection(script, getState().kana.selection[script]);
  return { queue: shuffle(items, createRng(Date.now())), total: items.length, again: 0, usedFallback };
}

function isTyping(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && ["INPUT", "SELECT", "TEXTAREA", "BUTTON", "A"].includes(target.tagName);
}

function Flashcards({ script }: { script: KanaScript }) {
  const { t } = useT();
  const { record } = useKanaActions();
  const [deck, setDeck] = useState(() => newDeck(script));
  const [flipped, setFlipped] = useState(false);
  const [detail, setDetail] = useState<Kana | null>(null);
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
      if (detail || isTyping(e.target) || !current) return;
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
  }, [answer, current, detail, flipped]);

  const done = deck.total - deck.queue.length;

  return (
    <>
      <p className={shared.topLinks}>
        <Link to={`/kana/${script}`}>← {t(`kana.${script}`)}</Link>
      </p>
      <h1>
        {t(`kana.${script}`)} · {t("practice.flashcards")}
      </h1>
      {deck.usedFallback && <p className={shared.notice}>{t("kana.selectionFallback")}</p>}

      {current ? (
        <div className={practice.stage}>
          <div className={practice.header}>
            <div className={practice.headerRow}>
              <span>{t("practice.remaining", { count: deck.queue.length })}</span>
            </div>
            <ProgressBar value={done} max={deck.total} label={t("practice.flashcards")} />
          </div>

          <button
            type="button"
            key={`${current.id}-${deck.queue.length}`}
            className={styles.card}
            onClick={() => setFlipped(true)}
            disabled={flipped}
            aria-label={flipped ? undefined : `${current.kana} — ${t("practice.flip")}`}
          >
            <span className={practice.bigKana} lang="ja">
              {current.kana}
            </span>
            {flipped ? (
              <span className={styles.answer}>{current.romaji}</span>
            ) : (
              <span className={practice.hint}>{t("practice.flipHint")}</span>
            )}
          </button>

          {flipped && (
            <>
              <div className={`${practice.row} ${styles.tools}`}>
                <SpeakButton text={current.kana} />
                <Button onClick={() => setDetail(current)}>{t("practice.strokeOrder")}</Button>
              </div>
              <div className={styles.buttons}>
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
            <Button variant="primary" onClick={() => setDeck(newDeck(script))}>
              {t("practice.practiseAgain")}
            </Button>
            <ButtonLink to={`/kana/${script}`}>{t("kana.backToChart")}</ButtonLink>
          </div>
        </div>
      )}

      <KanaDetailDialog item={detail} onClose={() => setDetail(null)} />
    </>
  );
}
