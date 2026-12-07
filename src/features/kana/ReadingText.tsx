import { Fragment } from "react";
import { Ruby } from "../../components/Ruby";
import { useT } from "../../i18n/useT";
import { isPunctuation } from "../../lib/reading";
import type { ReadingSentence, ReadingToken } from "../../types/reading";
import styles from "./ReadingText.module.css";

interface Props {
  sentences: readonly ReadingSentence[];
  spacing: boolean;
  /** Romaji above every word. */
  allRomaji: boolean;
  /** Words whose romaji is shown: "sentence:token". */
  revealed: ReadonlySet<string>;
  selected: number | null;
  onWord: (sentence: number, token: number) => void;
  onSelect: (sentence: number) => void;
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

/** The whole passage as one paragraph. Tapping a word shows its romaji and selects its sentence. */
export function ReadingText({ sentences, spacing, allRomaji, revealed, selected, onWord, onSelect }: Props) {
  const { t } = useT();
  return (
    <p className={`${styles.text} ${spacing ? styles.spaced : ""}`} lang="ja">
      {sentences.map((sentence, s) => (
        <Fragment key={s}>
          {s > 0 && (spacing ? " " : <wbr />)}
          {/* Clicking punctuation (or the gaps) selects the sentence; words select it too. */}
          <span
            className={`${styles.sentence} ${selected === s ? styles.selected : ""}`}
            onClick={() => onSelect(s)}
          >
            {groupWords(sentence.tokens).map(({ index, word, punctuation }, g) => {
              const shown = allRomaji || revealed.has(`${s}:${index}`);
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
                        onFocus={() => onSelect(s)}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelect(s);
                          if (!allRomaji) onWord(s, index);
                        }}
                      >
                        {shown ? <Ruby word={word.kana} reading={word.romaji} readingLang="en" /> : word.kana}
                      </button>
                    )}
                    {punctuation}
                  </span>
                </Fragment>
              );
            })}
          </span>
        </Fragment>
      ))}
    </p>
  );
}
