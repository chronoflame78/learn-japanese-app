import { SpeakButton } from "../../components/SpeakButton";
import { pickLocale } from "../../i18n/pickLocale";
import { useT } from "../../i18n/useT";
import { sentenceKana, sentenceRomaji } from "../../lib/reading";
import type { ReadingSentence } from "../../types/reading";
import styles from "./SentencePanel.module.css";

interface Props {
  sentences: readonly ReadingSentence[];
  selected: number | null;
  showRomaji: boolean;
  showMeaning: boolean;
  onToggleRomaji: () => void;
  onToggleMeaning: () => void;
  onMove: (delta: -1 | 1) => void;
}

/** Sticky panel for the selected sentence: reveal its romaji and meaning, hear it, move to the next. */
export function SentencePanel(props: Props) {
  const { sentences, selected, showRomaji, showMeaning, onToggleRomaji, onToggleMeaning, onMove } = props;
  const { t, locale } = useT();
  const sentence = selected === null ? undefined : sentences[selected];

  return (
    <section className={styles.panel} aria-label={t("reading.sentencePanel")}>
      {selected === null || !sentence ? (
        <p className={styles.hint}>{t("reading.selectHint")}</p>
      ) : (
        <>
          <div className={styles.row}>
            <button
              type="button"
              className={styles.nav}
              onClick={() => onMove(-1)}
              disabled={selected === 0}
              aria-label={t("reading.prevSentence")}
            >
              ‹
            </button>
            <span className={styles.label} aria-live="polite">
              {t("reading.sentenceOf", { n: selected + 1, total: sentences.length })}
            </span>
            <button
              type="button"
              className={styles.nav}
              onClick={() => onMove(1)}
              disabled={selected === sentences.length - 1}
              aria-label={t("reading.nextSentence")}
            >
              ›
            </button>
            <span className={styles.spacer} />
            <button type="button" className={styles.toggle} aria-pressed={showRomaji} onClick={onToggleRomaji}>
              {t("reading.romaji")}
            </button>
            <button type="button" className={styles.toggle} aria-pressed={showMeaning} onClick={onToggleMeaning}>
              {t("reading.meaning")}
            </button>
            <SpeakButton text={sentenceKana(sentence.tokens, false)} />
          </div>
          {showRomaji && (
            <p className={styles.romaji} lang="en">
              {sentenceRomaji(sentence.tokens)}
            </p>
          )}
          {showMeaning && (
            <p className={styles.meaning} lang={locale}>
              {pickLocale(sentence.meaning, locale)}
            </p>
          )}
        </>
      )}
    </section>
  );
}
