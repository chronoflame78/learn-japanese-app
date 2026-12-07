/** A word with its reading as furigana above it. `readingLang` overrides the reading's language (e.g. romaji). */
export function Ruby({ word, reading, readingLang }: { word: string; reading: string; readingLang?: string }) {
  return (
    <ruby lang="ja">
      {word}
      <rp>(</rp>
      <rt lang={readingLang}>{reading}</rt>
      <rp>)</rp>
    </ruby>
  );
}
