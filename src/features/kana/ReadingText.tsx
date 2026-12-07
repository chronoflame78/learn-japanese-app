import { Fragment } from "react";
import { Ruby } from "../../components/Ruby";
import { useT } from "../../i18n/useT";
import { furiganaParts, isPunctuation } from "../../lib/reading";
import type { ReadingSentence, ReadingToken } from "../../types/reading";
import styles from "./ReadingText.module.css";

interface Props {
  sentences: readonly ReadingSentence[];
  spacing: boolean;
  /** Romaji above every word. */
  allRomaji: boolean;
  /** Show the normal spelling with kanji; readings above words are then furigana, not romaji. */
  kanji: boolean;
  /** Words whose romaji (or furigana) is shown: "sentence:token". */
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

/** What a word shows, and the reading that can appear above it (null = none). */
function display(word: ReadingToken, kanji: boolean): { text: string; reading: string | null; lang?: string } {
  if (!kanji) return { text: word.kana, reading: word.romaji, lang: "en" };
  return word.written ? { text: word.written, reading: word.kana } : { text: word.kana, reading: null };
}

/** Romaji over the whole word; furigana only over its kanji. */
function Annotated({ text, reading, lang, kanji }: { text: string; reading: string; lang?: string; kanji: boolean }) {
  if (!kanji) return <Ruby word={text} reading={reading} readingLang={lang} />;
  return (
    <>
      {furiganaParts(text, reading).map((part, i) =>
        part.reading === undefined ? part.text : <Ruby key={i} word={part.text} reading={part.reading} />,
      )}
    </>
  );
}

/**
 * The whole passage as one paragraph. Tapping a word shows its romaji (or, in the
 * kanji view, its furigana) and selects its sentence.
 */
export function ReadingText(props: Props) {
  const { sentences, spacing, allRomaji, kanji, revealed, selected, onWord, onSelect } = props;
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
              const view = word ? display(word, kanji) : null;
              const annotated = shown && view?.reading != null;
              return (
                <Fragment key={index}>
                  {g > 0 && (spacing ? " " : <wbr />)}
                  {/* A word and the punctuation after it never wrap apart. */}
                  <span className={styles.unit}>
                    {word && view && (
                      <button
                        type="button"
                        className={styles.word}
                        aria-pressed={annotated}
                        title={t(kanji ? "reading.wordFurigana" : "reading.wordRomaji", { word: view.text })}
                        onFocus={() => onSelect(s)}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelect(s);
                          if (!allRomaji) onWord(s, index);
                        }}
                      >
                        {annotated && view.reading !== null ? (
                          <Annotated text={view.text} reading={view.reading} lang={view.lang} kanji={kanji} />
                        ) : (
                          view.text
                        )}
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
