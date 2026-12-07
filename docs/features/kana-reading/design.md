# Kana reading — passages in hiragana & katakana

Status: **approved 2026-12-07, implemented** · amendment *Kanji view*: **approved
2026-12-07, implemented**

Short original passages written only in kana (no kanji). The learner reads them, then
checks themselves by revealing the romaji of one word, one sentence or the whole
passage. Meanings in English/Vietnamese can be revealed too. This moves kana practice
from single characters to connected text.

## Amendment: kanji view

A **Kanji** toggle on the passage page switches the whole paragraph between the kana
version and the same text as it is normally written in Japanese, with kanji
(わたし は コーヒー を のみました。 ↔ 私はコーヒーを飲みました。). This lets the learner
see how a passage they can read looks in real Japanese.

### Decisions

K1. **Each word token gets an optional hand-written `written` field**, the normal
    spelling of that word: `{ "kana": "のみました", "romaji": "nomimashita", "written": "飲みました" }`.
    Tokens without it (particles, katakana words, words usually written in kana such
    as とても or ください) show their `kana` in both views. *Why:* this keeps the
    token structure, so tap-a-word, sentence selection, spacing and romaji work in
    the kanji view unchanged. A sentence-level kanji string would lose all of that,
    and automatic kana→kanji conversion is unreliable (homophones: はし = 橋 / 箸).
K2. **Kanji choice = ordinary modern usage** (newspaper/textbook style, jōyō kanji),
    even when a kanji comes from a later Minna no Nihongo lesson. Words normally
    written in kana stay in kana. *Why:* the point is to show normal Japanese, not
    a lesson-limited version. The kanji area handles teaching individual kanji.
K3. **The toggle doesn't change the token text.** Only the display changes, so
    word selection, revealed words and the sentence panel stay as they are when
    switching views.
K4. **Spacing still follows the "Spaces between words" toggle** in the kanji view.
    Turn spacing off to see the text exactly as Japanese is printed.
K5. **The kanji toggle is hidden for passages with no `written` field at all** (the
    katakana-only level: menus, signs, word lists). There it would change nothing.
K6. **Keyboard shortcut `k`** toggles the kanji view, matching `r` / `m` / `s`.

K7. **Tapping a word in the kanji view shows furigana**, not romaji (answered
    2026-12-07; the recommended option was taken). "Show all romaji" becomes
    "Show all furigana" while the kanji view is on. Romaji stays available for
    each sentence in the panel. Furigana sits **only over the kanji**:
    `furiganaParts()` in `src/lib/reading.ts` aligns the kana with the kanji runs
    (行きました → い over 行, then きました; 使い方 → つか over 使, い, かた over 方).
    If alignment fails, the reading goes over the whole word.
K8. **The kanji view isn't remembered** (answered 2026-12-07). Each passage opens
    in kana. No stored-state change, so the state stays at v4.

### Open questions

None.

### Data changes and backfill

- `src/types/reading.ts`: `ReadingToken` gets `written?: string`.
- `src/data/reading/passages.json`: written forms are added by hand to all 16
  non-katakana passages: **317 tokens, 211 distinct words** (katakana passages need
  none). Names got common kanji spellings (中村, 優希). IDs and
  existing fields don't change, so read marks are untouched. Until a token has
  `written`, it shows its kana, so a half-filled passage still works.
- Data validation (`reading.test.ts`), new rules:
  - `written` is never on a punctuation token, and differs from `kana`;
  - `written` contains at least one kanji, and only kanji, hiragana, katakana and ー;
  - **okurigana consistency** (`okuriganaMatches()`): replacing each run of kanji in
    `written` (々 counts as kanji) with "one or more characters" must match `kana`
    (飲みました → `^.+みました$` matches のみました). This catches typos like
    飲みます for のみました;
  - every non-katakana passage has at least one `written` form, and katakana
    passages have none.

  The kanji readings themselves can't be checked automatically. Proofreading them
  is a manual check.

### Screens and interaction

- Toolbar gets a **Kanji** toggle button (`aria-pressed`, label "Show kanji" /
  "Hiện kanji"), placed after the spacing switch. The paragraph keeps `lang="ja"`.
- Kanji view: word buttons show `written ?? kana`. Tapping a word with `written`
  shows `<ruby>` furigana over its kanji (the `<rt>` inherits `lang="ja"`). Tapping a
  kana-only word shows nothing extra but still selects its sentence. The *Show all*
  button shows furigana on every kanji word. The word tooltip reads "Furigana for
  {word}" (`reading.wordFurigana`).
- The sentence panel is unchanged: romaji and meaning of the selected sentence, and
  🔊 (speech uses the kana text, which reads the same).
- The reading list stays in kana (titles and previews are unchanged).

### i18n

New keys: `reading.kanjiView` ("Show kanji" / "Hiện kanji"),
`reading.showAllFurigana` ("Show all furigana" / "Hiện toàn bộ furigana"),
`reading.wordFurigana`. `reading.shortcuts` gains "K = kanji" and reads
"R = all romaji/furigana".

### Size

About +6–8 KB raw (+2 KB gzip) on the lazy passages chunk. The main bundle grows
by < 1 KB. **Actual:** passages chunk 52.4 → 58.8 KB (gzip 10.9 → 12.4 KB). Main
JS 412.7 → 414.1 KB (gzip 125.2 → 125.7 KB). With 28 passages, the passages
chunk is 114.1 KB (22.8 KB gzip).

### Verification

- Data tests above.
- `reading.flows.test.tsx`: the Kanji toggle shows 私 / 飲みました and hides it again;
  `k` toggles it; tapping 学生 in the kanji view shows the furigana がくせい and no
  romaji; *Show all furigana* works; the toggle is absent on a katakana-only
  passage; selection and the panel survive switching views.
- `src/lib/reading.test.ts`: `okuriganaMatches` and `furiganaParts` (okurigana,
  kana between kanji, お-prefix, all-kanji words, the fallback).

### Manual checks (added)

- Proofread every `written` form: right kanji, natural choice of kanji vs kana.
- Furigana over multi-kanji words on a 360 px phone (ruby wider than the word).

## Decisions & open questions

### Decisions

1. **Part of the Kana area, its own screens.** It is reached from the Kana home page
   (a third card, "Reading", under Hiragana / Katakana). *Why:* it practises kana, and
   it doesn't depend on the kanji or grammar areas.
2. **Four levels, defined by which characters may appear**, checked by a data test:

   | Level ID | Allowed characters |
   |---|---|
   | `hiragana-1` | hiragana `basic` + `dakuten` (no small ゃゅょっ) |
   | `hiragana-2` | all hiragana, incl. yōon and small っ |
   | `katakana` | katakana only (all groups incl. extended, plus ー): menus, signs, lists of names and places |
   | `mixed` | hiragana + katakana: ordinary sentences with loanwords |

   All levels also allow the punctuation `、。？！`. (Quotation marks 「」 and a
   full-width space were dropped during implementation: no passage needs them, and
   quotes would need their own spacing rules.)
   *Why:* level 1 has to allow dakuten because without it there is no です, no が and
   no で, so natural sentences are almost impossible. Pure-katakana prose is
   unnatural, so the `katakana` level uses text that really is written in katakana
   (menus, signs, names).
3. **Text is stored as tokens (words), each with hand-written romaji.** Particles are
   separate tokens (`わたし` `は` → `watashi` `wa`). Romaji is **never generated**.
   *Why:* automatic kana→romaji conversion gets は/へ/を as particles wrong, and it
   can't place word boundaries. Hand-written tokens also make tap-a-word and the
   spacing toggle possible.
4. **The passage is one continuous paragraph**, not one block per sentence
   (changed 2026-12-07 at the user's request). There are three ways to reveal, all
   hidden by default:
   - tap a word → its romaji appears above it (as `<ruby>`), tap again to hide.
     The tap also **selects the word's sentence**;
   - per sentence: tapping a sentence (a word, its punctuation, or the gaps)
     selects it. A **sentence panel** stuck to the bottom of the screen shows
     "Sentence n of N", ‹ › to move between sentences, and **Romaji**, **Meaning**
     and 🔊 for the selected sentence. The panel's romaji and meaning stay hidden
     until pressed, so selecting a sentence doesn't give the answer away. (The user
     chose this over dropping per-sentence checks.)
   - toolbar: **Show all romaji** puts ruby romaji over every word inside the
     paragraph; **Show all meanings** shows the whole translation as one paragraph
     under the text.
5. **Word spacing toggle** (on by default). It puts a space between tokens, the way
   children's books are written. Turned off, the text runs together as normal
   Japanese. The choice is remembered.
6. **Read progress = "Mark as read"**, a button at the end of a passage that the
   learner presses. It is stored as a timestamp per passage ID, separate from the
   quiz `progress` map. *Why:* reading is self-checked and has no right/wrong
   answer, so it doesn't fit `ItemProgress` (correct/wrong/streak). The list shows ✓
   and "N of M read" per level.
7. **A speak button for the selected sentence** (in the sentence panel) reuses the existing `SpeakButton`/`useSpeech`. It
   is hidden when the device has no Japanese voice, as in the rest of the app.
   *Why:* it costs almost nothing, and hearing the sentence after reading it is a
   second way to check.
8. **Passage IDs are `reading-<level>-<slug>`**, e.g. `reading-hiragana-1-jikoshokai`.
   They are stable and key the read marks.
9. **Content is original**, on everyday topics close to the early Minna no Nihongo
   lessons (introductions, things, places, time, shopping). Nothing is copied from
   the textbook.
10. **The passage list is lazy-loaded** (`import()`) when the reading screens open, so
    it doesn't add to the initial bundle.

11. **Long vowels: Hepburn with macrons** (`とうきょう` = `tōkyō`, `コーヒー` = `kōhī`;
    `いい` stays `ii`, `えい` stays `ei`; `ん` before a vowel is `n'`: `sanzen'en`).
    *Why:* this matches the chart-page note and AGENTS.md. Letter-for-letter romaji
    (`toukyou`) was the alternative. (Approved with the design on 2026-12-07; the
    recommended option was taken.)
12. **20 passages: 5 per level.** The first 3 per level are short (4–6 sentences).
    2 longer ones per level (8–13 sentences) were added on 2026-12-07. Half of the
    longer ones are set at work (job, new company, office words, presentation,
    working from home), at the user's request. Within a level, passages are listed
    in data order, short ones first.
    **28 passages since a later 2026-12-07 addition** (hiragana-1: 7, hiragana-2: 8,
    katakana: 6, mixed: 7). It added folk tales and fables (うさぎとかめ,
    きたかぜとおひさま, ももたろう, かさじぞう, きんのおの), a sports word list, and two
    office passages (a phone call at work, a first day at work). The user suggested
    free stories from the internet. Text found online is not copied: many "free"
    readers are still copyrighted. The stories are **original retellings of
    public-domain folk tales and Aesop's fables**, written to each level's character
    limits. No quotation marks are used, so dialogue is reported speech
    (…と いいました).
13. **The Reading card on the Kana home page shows "N of M read"** and a progress
    bar once the passages have loaded, and a one-line hint before that.

### Open questions

None.

## Existing architecture involved

- `src/app/routes.tsx` — the `kana/:script` route. A static segment `kana/reading`
  ranks above the dynamic `:script` in React Router, so the new route doesn't
  collide. A component test covers this.
- `src/features/kana/KanaHomePage.tsx` — gets the third "Reading" card.
- `src/lib/storage.ts` — `AppState` v3; it gains a `reading` slice (→ v4).
- `src/components/Ruby.tsx` — `<ruby lang="ja">` for word romaji (`word` = kana,
  `reading` = romaji). It gains an optional `readingLang` prop that sets `lang` on
  the `<rt>`, so romaji isn't read with a Japanese voice. Kanji callers are unchanged.
- `src/components/SpeakButton.tsx`, `src/lib/useSpeech.ts` — reused.
- `src/data/kana/{hiragana,katakana}.json` + `src/lib/kana.ts` — the source of the
  allowed character sets for the level test.
- `src/data/kanji/index.ts` — the lazy-loading pattern to copy.

## Approach

Files created:

```
src/types/reading.ts                       ReadingLevel, ReadingPassage, ReadingSentence, ReadingToken
src/data/reading/passages.json             all passages (one array; small)
src/data/reading/index.ts                  lazy loader
src/data/reading/reading.test.ts           data validation
src/lib/reading.ts                         allowedChars(level), sentenceRomaji, sentenceKana,
                                           sortPassages, nextPassage, countRead (pure), loadPassages
src/lib/reading.test.ts
src/features/kana/ReadingListPage.tsx      passages grouped by level
src/features/kana/ReadingPage.tsx          one passage: toolbar, text, panel, mark as read; holds reveal/selection state
src/features/kana/ReadingText.tsx          the whole passage as one paragraph of tappable words
src/features/kana/SentencePanel.tsx        sticky panel for the selected sentence: ‹ ›, romaji, meaning, speak
src/features/kana/ReadingCard.tsx          the card on the Kana home page
src/features/kana/WithPassages.tsx         loading / error wrapper (like WithKanji)
src/features/kana/useReadingData.ts        lazy load with retry
src/features/kana/useReadingActions.ts     setRead, setSpacing, resetReading
src/features/kana/*.module.css
src/features/kana/reading.flows.test.tsx
```

Files changed: `src/app/routes.tsx`, `src/lib/storage.ts` (+ test),
`src/features/kana/KanaHomePage.tsx` (+ css), `src/components/Ruby.tsx`,
`src/i18n/en.json`, `src/i18n/vi.json`.

Alternative rejected: storing each sentence as one kana string plus one romaji
string. It is simpler to write, but it makes tap-a-word and the spacing toggle
impossible, and the data couldn't be checked token by token.

## Content data

```ts
// src/types/reading.ts
import type { LocalizedText } from "./i18n";

export const READING_LEVELS = ["hiragana-1", "hiragana-2", "katakana", "mixed"] as const;
export type ReadingLevel = (typeof READING_LEVELS)[number];

export interface ReadingToken {
  /** Kana word or punctuation: "わたし", "は", "。" */
  kana: string;
  /** Hand-written Hepburn romaji: "watashi", "wa"; punctuation → ".", ",", "?", "!". */
  romaji: string;
  /** Normal spelling with kanji: "私", "飲みました" (see *Amendment: kanji view*). */
  written?: string;
}

export interface ReadingSentence {
  tokens: ReadingToken[];
  meaning: LocalizedText;
}

export interface ReadingPassage {
  /** "reading-hiragana-1-jikoshokai" — stable; read marks use it. */
  id: string;
  level: ReadingLevel;
  title: LocalizedText;
  sentences: ReadingSentence[];
}
```

Example entry (original text):

```json
{
  "id": "reading-hiragana-1-jikoshokai",
  "level": "hiragana-1",
  "title": { "en": "Introducing myself", "vi": "Giới thiệu bản thân" },
  "sentences": [
    {
      "tokens": [
        { "kana": "はじめまして", "romaji": "hajimemashite" },
        { "kana": "。", "romaji": "." }
      ],
      "meaning": { "en": "Nice to meet you.", "vi": "Rất vui được gặp bạn." }
    },
    {
      "tokens": [
        { "kana": "わたし", "romaji": "watashi" },
        { "kana": "は", "romaji": "wa" },
        { "kana": "なかむら", "romaji": "nakamura" },
        { "kana": "です", "romaji": "desu" },
        { "kana": "。", "romaji": "." }
      ],
      "meaning": { "en": "I am Nakamura.", "vi": "Tôi là Nakamura." }
    }
  ]
}
```

Rendering rules (in `src/lib/reading.ts`):
- **Sentence romaji**: token romaji joined with spaces, with punctuation attached to
  the word before it and the first letter capitalised: `Watashi wa nakamura desu.`
- **Kana text**: tokens joined with a space when spacing is on, and with nothing when
  it is off. Punctuation never gets a space before it.

## Stored state

`AppState` goes from version 3 to **version 4**:

```ts
reading: {
  /** Passage ID → epoch ms when marked as read. */
  read: Record<string, number>;
  /** Show spaces between words. Default true. */
  spacing: boolean;
};
```

- **Migration v3 → v4:** keep everything and add `reading: { read: {}, spacing: true }`.
  v1/v2 already go through the existing steps, and the new slice falls back to its
  default when absent, the same way `kanji` was added in v3. No progress is lost.
- Reading is tolerant: non-finite timestamps are dropped one by one, and a
  non-boolean `spacing` becomes `true`.
- Read marks for IDs no longer in the data are kept (same rule as `progress`).
- The reset buttons on the Kana home page don't clear read marks. A
  "Reset reading progress" button sits on the reading list, with the same in-page
  confirm pattern.

## Routes

| URL | Screen |
|---|---|
| `/#/kana/reading` | Passage list, grouped by level |
| `/#/kana/reading/:id` | One passage |

New routes only; no existing route changes. An unknown `:id` shows the not-found page.

## Screens and interaction

**Reading list**
- Four sections, one per level, each with a short line on what it uses (e.g. "Basic
  hiragana + dakuten") and "N of M read".
- Each passage is a card with its title (in the current locale), the first few kana
  (`lang="ja"`) as a preview, its sentence count, and ✓ if read.

**Passage page**
- Header: title, level, ← back to list.
- Toolbar (wraps on mobile): **Spaces between words** (toggle), **Show all romaji**,
  **Show all meanings**. The show-all buttons are toggles (`aria-pressed`).
- **Text:** the whole passage is one `<p lang="ja">`, large (`--font-ja`, 1.5rem on
  mobile, 1.75rem from 640 px). Sentences follow each other on the same line, and
  each sentence is a `<span>` that can be selected. Every word token is a `<button>`;
  tapping it toggles its romaji as `<ruby>` above and selects the sentence. While
  *Show all romaji* is on, every word shows its ruby and tapping only selects.
  Punctuation is plain text kept on the same line as the word before it (no-wrap
  unit). With spacing on, word buttons are at least 44 × 44 px.
- **Selected sentence:** a soft accent background, plus an accent bar under each
  word (so the selection doesn't rely on colour alone).
- **All meanings:** one paragraph under the text, with an accent border on the left.
- **Sentence panel:** sticky above the bottom tab bar on mobile, and at the window
  bottom on desktop, like the kana chart's start bar. With nothing selected it shows
  a hint ("Tap a word or a sentence to check it here."). With a sentence selected:
  ‹ "Sentence n of N" › (disabled at the ends), then **Romaji**, **Meaning**
  (toggles, `aria-pressed`) and 🔊. Revealed romaji/meaning lines appear inside the
  panel. Each sentence remembers what was revealed while the page is open.
- End of the passage: **Mark as read** / **Read ✓ (undo)**, then **Next passage**
  (the next one in the same level, or the first of the next level).
- Mobile (360 px): the paragraph wraps freely. With spacing on, lines break between
  words. With spacing off, a long sentence may break anywhere, which is normal for
  Japanese. Ruby romaji makes the line taller but never causes horizontal scrolling.
- Keyboard: words and buttons are in normal tab order, and Enter/Space toggles them.
  Focusing a word selects its sentence. Shortcuts on the passage page: `←` / `→` =
  previous / next sentence (the first press selects sentence 1), `r` = show all
  romaji, `m` = show all meanings, `s` = toggle spacing. They are ignored while focus is in a text field (there are
  none today) or a modifier key is held. A one-line hint lists them; it is hidden
  on touch-only devices (`hover: none`).

States: the list shows a loading line while the lazy chunk loads. A level with no
passages yet is not shown.

## i18n

New UI keys (`en.json` + `vi.json`):
`reading.title`, `reading.intro`, `reading.cardHint`, `reading.readCount`
("{read} of {total} read"), `reading.level.hiragana-1|hiragana-2|katakana|mixed`,
`reading.levelHint.*` (one line per level, no kana in it — UI strings carry no
`lang="ja"`), `reading.sentences` ("{n} sentences"), `reading.readBadge`,
`reading.spacing`, `reading.showAllRomaji`, `reading.showAllMeanings`,
`reading.romaji`, `reading.meaning`, `reading.wordRomaji` ("Romaji for {word}"),
`reading.sentenceOf` ("Sentence {n} of {total}"), `reading.sentencePanel`,
`reading.selectHint`, `reading.prevSentence`, `reading.nextSentence`, `reading.markRead`, `reading.markedRead`, `reading.next`,
`reading.backToList`, `reading.reset`, `reading.resetConfirm`, `reading.loadError`,
`reading.shortcuts`. Loading/retry/cancel reuse `common.*` and `practice.reset*`.

Content: `title` and each sentence's `meaning` are `{ en, vi }`. Kana and romaji are
the same in both locales.

## Dependencies and performance

- No new dependencies.
- 12 passages × ~5 sentences × ~8 tokens ≈ 15–20 KB raw, ~4 KB gzip, in a separate
  lazy chunk. The initial bundle grows only by the route components (est. +6–8 KB).
  **Actual:** passages chunk 18.7 KB (4.4 KB gzip). Main JS 398.7 → 410.6 KB
  (gzip 121.6 → 124.5 KB, +12 KB raw, about 1.5× the estimate: three pages, the
  card, the data hooks and the reading helpers). CSS 22.8 → 26.3 KB (gzip 4.9 →
  5.4 KB). The Kana home page loads the passages chunk to show the read count.
  After the switch to one paragraph plus a sentence panel: main JS 412.7 KB (125.2 KB
  gzip), CSS 27.3 KB (5.6 KB gzip). With 20 passages the lazy passages chunk is
  52.4 KB (10.9 KB gzip). It is still loaded only by the reading screens and the
  Kana home card.

## Accessibility

- The kana text container has `lang="ja"`. The romaji `<rt>` and the romaji/meaning
  lines get `lang="en"`/the UI locale, so screen readers don't read romaji with a
  Japanese voice.
- Word buttons: `aria-pressed` shows whether the romaji is revealed. Their
  accessible name is the kana itself (plus the romaji once revealed);
  `reading.wordRomaji` is only a `title` tooltip, so the label doesn't hide the
  Japanese text.
- The sentence panel is a labelled region ("Selected sentence"). Its "Sentence n of
  N" label is `aria-live="polite"`, so moving the selection is announced. ‹ › have
  `aria-label`s.
- The sentence `<span>` is clickable only as a convenience for mouse/touch.
  Keyboard users select a sentence by focusing a word or with ← →, so no
  non-button element needs to be focusable.
- Revealed lines are in the DOM only when shown (not hidden with CSS), so a screen
  reader doesn't give the answer away.
- Colour is never the only signal (✓ text plus icon). With `prefers-reduced-motion`,
  reveals have no transition.

## Error handling

- Unknown passage ID → not-found page.
- Lazy chunk fails to load (offline after an update) → error line with a **Retry**
  button.
- Corrupt `reading` state → defaults, via `migrate()`.

## Technical decisions and trade-offs

- **Hand-written romaji vs a converter.** It is more work for each passage, but it is
  correct for particles and word boundaries. The data test catches structural
  mistakes; correct readings need a human review (see *Manual checks*).
- **One `passages.json` vs a file per level.** One file is enough at this size. If
  it grows past ~100 passages it can be split per level without changing IDs.
- **Read marks outside `progress`.** This keeps `ItemProgress` meaning "answered a
  question" and avoids counting reading in the kana "known" totals.
- **Many tab stops** (every word is a button). It is acceptable for short passages.
  The sentence panel comes after the text, matching the visual order. The shortcuts
  (`←` `→`, `r`, `m`) let keyboard users skip the per-word stops.
- **Sentence panel vs per-sentence buttons in the text.** Buttons inside the text
  would break the continuous paragraph. The sticky panel keeps the text clean, and
  the checks stay within reach on a phone while scrolling.

## Verification

Automated (Vitest + RTL, harness exists):

- `reading.test.ts` (data): IDs unique and match `^reading-(hiragana-1|hiragana-2|katakana|mixed)-[a-z0-9-]+$`
  and contain the passage's level; `title` and `meaning` have both locales
  non-empty; every sentence has ≥ 1 word token; **every character of every token is
  allowed by the passage's level** (sets built from the kana data + punctuation);
  no kanji anywhere; word-token romaji is non-empty and matches
  `^[A-Za-zāēīōūĀĒĪŌŪ']+$` (capitals allowed for names); punctuation tokens map to
  the fixed romaji table.
- `reading.test.ts` (lib): `sentenceRomaji` joins and capitalises correctly,
  punctuation attaches to the word before it; `sentenceKana` with spacing on/off;
  level character sets; sort/next passage; `countRead` ignores unknown IDs.
- `storage.test.ts`: v3 state migrates to v4 keeping progress and selections; corrupt
  `reading` fields fall back individually.
- `reading.flows.test.tsx`: `/kana/reading` renders the list (not the chart's
  not-found); the passage is one `lang="ja"` paragraph; tapping a word shows its
  romaji and selects its sentence without revealing the sentence's romaji; the
  panel's **Romaji** / **Meaning** reveal only the selected sentence, and › moves on
  with that sentence's reveals hidden; **Show all romaji** puts ruby on every word
  and **Show all meanings** shows the full translation; `r` and ← → work; spacing
  toggle persists across remount; **Mark as read** shows ✓ on the list; Vietnamese locale
  shows Vietnamese titles/meanings; unknown ID → not-found.

## Manual checks

- Proofread every passage: readings, romaji (は/へ/を, っ, long vowels), natural
  Japanese, and that the en/vi meanings match.
- Phone (360–390 px) and desktop: line wrapping with spacing on/off, ruby romaji
  not overlapping the line above, toolbar wrapping with Vietnamese labels.
- How tapping words feels on a real touch screen, especially with spacing off
  (see *Observed Technical Debt*).
- Japanese font rendering of small ゃ/っ and ー in running text.
- Dark mode contrast of the muted romaji line.

## Not in scope

Typed answers or scoring for reading, audio recordings, furigana/kanji passages
(those belong with the kanji area later), user-written passages.

## Observed Technical Debt

- **Tap targets with spacing off are narrower than 44 px.** Word buttons stay 44 px
  tall, but with spacing off they are only as wide as their text (≈ 17 px for は at
  360 px). Padding would bring back the gaps that this mode removes. With spacing
  on, every word is at least 44 × 44 px.
- **A word never wraps inside itself** (word + punctuation is a no-wrap unit). This
  is fine for the current words (≤ 9 kana). A much longer token could overflow a
  360 px line.
