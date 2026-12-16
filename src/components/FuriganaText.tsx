import { Fragment, type ReactNode } from "react";
import { parseFurigana } from "../lib/furigana";
import { Ruby } from "./Ruby";

interface FuriganaTextProps {
  /** Japanese with `{漢字|かんじ}` markup. */
  text: string;
  /** Show readings above kanji; when false, kanji are shown plain. */
  furigana: boolean;
  /** Replaces this marker (e.g. a quiz blank) with `gap`. */
  marker?: string;
  gap?: ReactNode;
  className?: string;
}

/** Japanese text with optional furigana, rendered with `<ruby>`. */
export function FuriganaText({ text, furigana, marker, gap, className }: FuriganaTextProps) {
  return (
    <span lang="ja" className={className}>
      {parseFurigana(text).map((segment, i) => {
        if (segment.reading !== undefined) {
          return furigana ? <Ruby key={i} word={segment.text} reading={segment.reading} /> : segment.text;
        }
        if (!marker || !segment.text.includes(marker)) return segment.text;
        const parts = segment.text.split(marker);
        return (
          <Fragment key={i}>
            {parts.map((part, j) => (
              <Fragment key={j}>
                {j > 0 && gap}
                {part}
              </Fragment>
            ))}
          </Fragment>
        );
      })}
    </span>
  );
}
