import { Fragment, useState } from "react";
import { Ruby } from "../../components/Ruby";
import { SpeakButton } from "../../components/SpeakButton";
import { pickLocale } from "../../i18n/pickLocale";
import { useT } from "../../i18n/useT";
import { isPunctuation, sentenceKana, sentenceRomaji } from "../../lib/reading";
import type { ReadingSentence as Sentence, ReadingToken } from "../../types/reading";
import styles from "./ReadingSentence.module.css";

interface Props {
  sentence: Sentence;
  /** 1-based position in the passage. */
  n: number;
  spacing: boolean;
  allRomaji: boolean;
  allMeanings: boolean;
}

interface WordGroup {
  /** Token index of the word (or of the punctuation, for leading punctuation). */
  index: number;
  word: ReadingToken | null;
  /** Punctuation directly after the word: "。", "、". */
  punctuation: string;
}

function groupWords(tokens: readonly ReadingToken[]): WordGroup[] {
  const groups: WordGroup[] = [];
  tokens.forEach((token, index) => {
    const last = groups.at(-1);
    if (isPunctuation(token) && last) last.punctuation += token.kana;
    else if (isPunctuation(token)) groups.push({ index, word: null, punctuation: token.kana });
    else groups.push({ index, word: token, punctuation: "" });
  });
  return groups;
}

/** One sentence: tappable words, and buttons revealing its romaji and meaning. */
export function ReadingSentence({ sentence, n, spacing, allRomaji, allMeanings }: Props) {
  const { t, locale } = useT();
  const [words, setWords] = useState<ReadonlySet<number>>(new Set());
  const [romaji, setRomaji] = useState(false);
  const [meaning, setMeaning] = useState(false);
  const showRomaji = allRomaji || romaji;
  const showMeaning = allMeanings || meaning;

  const toggleWord = (i: number) =>
    setWords((prev) => {
      const next = new Set(prev);
      if (!next.delete(i)) next.add(i);
      return next;
    });

  return (
    <li className={styles.sentence} aria-label={t("reading.sentenceN", { n })}>
      <p className={`${styles.kana} ${spacing ? styles.spaced : ""}`} lang="ja">
        {groupWords(sentence.tokens).map(({ index, word, punctuation }, g) => {
          const shown = words.has(index);
          return (
            <Fragment key={index}>
              {g > 0 && (spacing ? " " : <wbr />)}
              {/* A word and the punctuation after it never wrap apart. */}
              <span className={styles.unit}>
                {word && (
                  <button
                    type="button"
                    className={styles.word}
                    aria-pressed={shown}
                    title={t("reading.wordRomaji", { word: word.kana })}
                    onClick={() => toggleWord(index)}
                  >
                    {shown ? <Ruby word={word.kana} reading={word.romaji} readingLang="en" /> : word.kana}
                  </button>
                )}
                {punctuation}
              </span>
            </Fragment>
          );
        })}
      </p>
      <div className={styles.controls}>
        <button
          type="button"
          className={styles.toggle}
          aria-pressed={showRomaji}
          disabled={allRomaji}
          onClick={() => setRomaji((v) => !v)}
        >
          {t("reading.romaji")}
        </button>
        <button
          type="button"
          className={styles.toggle}
          aria-pressed={showMeaning}
          disabled={allMeanings}
          onClick={() => setMeaning((v) => !v)}
        >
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
    </li>
  );
}
