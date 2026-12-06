# Kana — Hiragana & Katakana

Status: **approved 2026-12-04**

Learn and practise hiragana and katakana: a chart to study from, flashcards, and
quizzes, with per-character progress saved in the browser.

## Decisions & open questions

### Decisions

1. **Scope of characters: 104 per script** — 46 basic (incl. ん/ン), 25 dakuten and
   handakuten (が…ぽ), 33 yōon combinations (きゃ…ぴょ, incl. ぎゃ/じゃ/びゃ/ぴゃ rows).
   *Why:* that is everything Minna no Nihongo lesson 1 assumes is already known.
   Obsolete ゐ/ゑ and the rare ぢゃ/ぢゅ/ぢょ are excluded.
2. **Kana data has no translated text.** Each item is the character, its romaji and
   its chart position; nothing needs `{ en, vi }`. *Why:* a kana has no meaning to
   translate, so the data stays small and both locales share it.
3. **Romaji is Hepburn** (し = shi, つ = tsu, ふ = fu), and typed answers also accept
   common alternatives (si, tu, hu, ti, zi, wo for を also as o). *Why:* learners
   arrive with different romanisation habits; marking `si` wrong teaches nothing.
4. **IDs are `hira-<key>` / `kata-<key>`**, where `key` is a unique romanisation:
   Hepburn, except where two kana share a Hepburn spelling — ぢ = `di`, づ = `du`,
   を = `wo`. Examples: `hira-shi`, `hira-kya`, `kata-di`. *Why:* readable, stable, and
   unique; these IDs key saved progress and must never change once shipped.
5. **One shared progress record for all areas**, keyed by item ID
   (`progress["hira-ka"]`), not a kana-only store. *Why:* kanji and grammar will need
   the same "seen / right / wrong / streak" record; IDs are already globally unique by
   prefix, so one shape serves all three and avoids a second migration later.
6. **"Known" = answered correctly 3 times in a row** (streak ≥ 3); a wrong answer
   resets the streak to 0. *Why:* simple, visible, easy to reason about. Real spaced
   repetition (review intervals) is out of scope here — see *Not in scope*.
7. **The practice selection (which groups/rows) is remembered per script** in
   `localStorage`, not put in the URL. *Why:* personal app, no sharing of links
   needed, and the URLs stay short and stable.
8. **Quiz session = 20 questions** (or every selected character once, if fewer than
   20 are selected). Characters the learner gets wrong are more likely to be picked
   (weighted by `wrong − streak`, minimum weight 1). *Why:* keeps a session short on
   a phone while focusing on weak characters.
9. **Three quiz modes:** kana → pick romaji (4 choices), romaji → pick kana
   (4 choices), kana → type romaji. Distractors come from the same group first
   (basic/dakuten/yōon) so the choice isn't trivially obvious.
10. **Small っ and the long-vowel mark ー** are explained in a short note on the chart
    page, not drilled as items. *Why:* they are not stand-alone sounds; drilling
    them in isolation is misleading. (They will be practised through words in the
    kanji/vocabulary features.)

11. **Extended katakana: included** (answered 2026-12-04). This is a 4th,
    katakana-only group of 20 loanword combinations: ファ フィ フェ フォ · ヴァ ヴィ ヴ
    ヴェ ヴォ · ウィ ウェ ウォ · ティ トゥ · ディ ドゥ · シェ ジェ チェ · ツァ. Their IDs
    use an `ext-` namespace (`kata-ext-ti`) because several spellings collide with
    basic keys (ディ vs ヂ `di`, ウォ vs ヲ `wo`).
12. **Pronunciation audio: included** (answered 2026-12-04). A play button uses the
    browser's speech synthesis with a `ja` voice and is hidden when the device has
    none. It appears on the character detail panel, on the flashcard back, and after
    a quiz answer.
13. **Stroke order: included now** (answered 2026-12-04). See *Stroke order* below.
    The data comes from KanjiVG (CC BY-SA 3.0), credited in Settings and the README.

### Open questions

None.

## Existing architecture involved

- `src/app/routes.tsx` — `/kana` currently renders the placeholder
  `src/features/kana/KanaPage.tsx` ("Coming soon").
- `src/lib/storage.ts` — `AppState` is version 1: `{ version: 1, settings: { locale } }`;
  `migrate()` returns defaults for any non-v1 data.
- `src/i18n/` — `useT()` for UI strings; `en.json`/`vi.json` must keep identical keys
  (enforced by `src/i18n/messages.test.ts`).
- `src/styles/tokens.css` — colours, spacing, `--tap-size: 44px`, `--font-ja`.
- No content data, no shared components and no `src/data` tests exist yet; this is the
  first feature to add them.

## Approach

Files created:

```
src/types/kana.ts                     Kana, KanaScript, KanaGroup types
src/types/progress.ts                 ItemProgress (shared by all areas)
src/data/kana/hiragana.json           104 items
src/data/kana/katakana.json           104 items (+ extended, if approved)
src/data/kana/kana.test.ts            data-validation tests
src/lib/kana.ts                       load by script, chart layout, accepted answers
src/lib/kana.test.ts
src/lib/progress.ts                   recordAnswer, isKnown, pickWeighted (pure)
src/lib/progress.test.ts
src/lib/quiz.ts                       buildQuestions, makeChoices, checkTypedAnswer (pure)
src/lib/quiz.test.ts
src/lib/shuffle.ts                    seeded shuffle (deterministic in tests)
src/features/kana/KanaHomePage.tsx    choose script + summary of progress
src/features/kana/KanaChartPage.tsx   chart, selection, start buttons
src/features/kana/KanaChart.tsx       grid component (basic / dakuten / yōon)
src/features/kana/GroupSelector.tsx   pick groups/rows to practise
src/features/kana/FlashcardsPage.tsx
src/features/kana/QuizPage.tsx
src/features/kana/QuizResult.tsx
src/features/kana/useKanaProgress.ts  hook over storage for progress + selection
src/features/kana/*.module.css
src/features/kana/*.test.tsx          component flows
src/components/ChoiceButton.tsx       reused later by kanji/grammar quizzes
src/components/ProgressBar.tsx
```

Files changed: `src/app/routes.tsx`, `src/lib/storage.ts` (+ test),
`src/i18n/en.json`, `src/i18n/vi.json`, `src/app/HomePage.tsx` (no change in
behaviour; card still links to `/kana`). `src/features/kana/KanaPage.tsx` is
removed (replaced by `KanaHomePage.tsx`).

## Content data

```ts
// src/types/kana.ts
export type KanaScript = "hiragana" | "katakana";
export type KanaGroup = "basic" | "dakuten" | "yoon" | "extended"; // extended: katakana only, if approved

export interface Kana {
  id: string;            // "hira-shi" — stable, never renamed
  kana: string;          // "し"
  romaji: string;        // Hepburn, shown to the learner: "shi"
  altRomaji?: string[];  // also accepted when typing: ["si"]
  group: KanaGroup;
  row: string;           // chart row key: "a" | "k" | "s" | … | "n" | "ky" | "g" …
  col: number;           // 0–4 = a/i/u/e/o column; yōon use 0,2,4 (ya/yu/yo)
}
```

File: one JSON array per script, in chart order. Example entries:

```json
[
  { "id": "hira-shi", "kana": "し", "romaji": "shi", "altRomaji": ["si"], "group": "basic", "row": "s", "col": 1 },
  { "id": "hira-di", "kana": "ぢ", "romaji": "ji", "altRomaji": ["di"], "group": "dakuten", "row": "d", "col": 1 },
  { "id": "hira-kya", "kana": "きゃ", "romaji": "kya", "group": "yoon", "row": "ky", "col": 0 }
]
```

Hiragana and katakana items for the same sound share the same `key`, `romaji`,
`row` and `col` — only the prefix and character differ. A test enforces this.

## Stored state

`AppState` goes from version 1 to **version 2**:

```ts
// src/types/progress.ts
export interface ItemProgress {
  correct: number;   // total correct answers
  wrong: number;     // total wrong answers
  streak: number;    // consecutive correct; reset to 0 on a wrong answer
  lastSeen: number;  // epoch ms
}

// src/lib/storage.ts
interface AppState {
  version: 2;
  settings: { locale: Locale | null };
  progress: Record<string, ItemProgress>;              // keyed by item ID, all areas
  kana: { selection: Record<KanaScript, KanaGroupRow[]> }; // e.g. ["basic:a", "basic:k", "yoon:ky"]
}
```

- **Migration v1 → v2:** keep `settings`, add `progress: {}` and the default
  selection (all `basic` rows). Nothing else exists in v1, so no progress is lost.
- `migrate()` keeps valid `ItemProgress` entries and drops malformed ones (non-numbers,
  negative counts) individually rather than discarding the whole state.
- Progress for an ID that no longer exists in the data is kept (harmless, small) so
  that a mistakenly removed item restored later regains its history.
- Size: ~210 kana × ~60 bytes ≈ 13 KB — far below localStorage limits.
- Writes happen once per answered question (not on every render).

Reset: a "Reset kana progress" button on the kana home page removes only the
`hira-*`/`kata-*` entries (with a confirm step in the page, not a browser dialog).
Full export/reset belongs to the later `settings` feature.

## Routes

| URL | Screen |
|---|---|
| `/#/kana` | Kana home: choose Hiragana or Katakana; known-count per script |
| `/#/kana/hiragana` · `/#/kana/katakana` | Chart + selection + start buttons |
| `/#/kana/:script/flashcards` | Flashcards over the current selection |
| `/#/kana/:script/quiz?mode=choice-romaji\|choice-kana\|typing` | Quiz |

`/kana` already exists, so the nav link and home card keep working. An unknown
`:script` or `mode` renders the not-found page (unknown `mode` falls back to
`choice-romaji` instead — cheaper for the learner than a dead end).

## Screens and interaction

**Kana home** — two large cards (あ Hiragana / ア Katakana) with "N of 104 known"
and a thin progress bar.

**Chart page**
- Sections: Basic, Dakuten & handakuten, Yōon (and Extended if approved).
- Basic/dakuten: 5-column grid (a i u e o), gaps for the empty cells (や row, わ row,
  ん alone). Yōon: 3 columns (ya yu yo).
- Each cell: big kana, romaji beneath (romaji can be hidden with a toggle, to
  self-test), and a small dot: none = unseen, half = learning, full = known.
- Selection: each row has a checkbox at its start; each section has "select all".
  At least one row must be selected for the start buttons to be enabled.
- Buttons: **Flashcards**, **Quiz** (with mode picker). On mobile these sit in a bar
  fixed above the bottom navigation so they stay reachable while scrolling.
- Below the chart: the short note on small っ and ー (decision 10).
- Width: at 360 px the 5-column grid gives ~60 px cells — larger than the 44 px touch
  minimum.

**Flashcards**
- Card shows the kana; tap (or Space/Enter) to flip and show the romaji.
- After flipping: **Again** / **Got it** (keys `1` / `2`, or ← / →).
  *Again* puts the card back later in the deck and records a wrong answer;
  *Got it* records a correct answer.
- Ends when every card has been marked *Got it* once; shows a summary and
  "Practise again" / "Back to chart".

**Quiz**
- Header: question `n / 20` and a progress bar.
- Choice modes: 4 large buttons (2×2 grid on mobile, 1×4 row on desktop); keys
  `1`–`4` choose. After answering, the right answer turns green, a wrong pick red;
  **Next** (Enter) continues. No timer.
- Typing mode: text input (auto-focused, `autocapitalize="off"`,
  `autocomplete="off"`, `spellcheck=false`); Enter submits; answers trimmed and
  lower-cased, checked against `romaji` + `altRomaji`.
- Result: score, list of missed characters (kana + correct romaji), buttons
  **Retry missed** (only those characters), **New quiz**, **Back to chart**.
- Leaving mid-quiz loses the session but keeps progress already recorded (each answer
  is saved as it happens).

## i18n

New UI keys in both `en.json` and `vi.json` (names indicative):
`kana.hiragana`, `kana.katakana`, `kana.knownCount` ("{known} of {total} known"),
`kana.group.basic|dakuten|yoon|extended`, `kana.selectAll`, `kana.showRomaji`,
`kana.flashcards`, `kana.quiz`, `kana.mode.choiceRomaji|choiceKana|typing`,
`kana.flip`, `kana.again`, `kana.gotIt`, `kana.question` ("Question {n} of {total}"),
`kana.next`, `kana.correct`, `kana.incorrect`, `kana.answerWas`, `kana.score`,
`kana.retryMissed`, `kana.newQuiz`, `kana.backToChart`, `kana.reset`,
`kana.resetConfirm`, `kana.selectAtLeastOne`, `kana.smallTsuNote`, `kana.longVowelNote`.

No content text needs `{ en, vi }`. Kana chart labels (a/ka/sa…) are romaji and are
the same in both languages.

## Stroke order

- **Data source:** KanjiVG SVGs, one per character in a 109×109 viewBox. Strokes are
  `<path>` elements in writing order, plus a stroke-number layer with label positions.
  The licence is CC BY-SA 3.0, so Settings and the README credit it ("Stroke data:
  KanjiVG, CC BY-SA 3.0") and the generated data file carries the same licence.
- **Generated once at build time, never fetched at runtime:**
  `scripts/build-kana-strokes.mjs` reads the KanjiVG SVG files from a local folder
  (downloaded once, outside the repo) and writes `src/data/strokes/kana.json` as
  `Record<character, { strokes: string[]; labels: [x, y][] }>`: the path `d` strings
  in stroke order and the stroke-number positions. Only single characters are stored
  (including small ゃゅょっァィゥェォ). Yōon and extended items are drawn as their
  characters side by side.
- **Lazy-loaded** with `import()` the first time a detail panel opens, so it doesn't
  add to the initial bundle.
- **Component:** `src/components/StrokeOrder.tsx` draws each stroke in order by
  animating `stroke-dashoffset` (plain CSS, no library). A faint full character sits
  underneath as a guide, and each stroke start is numbered. Controls: **Play/Replay**
  and **Step** (one stroke at a time). Under `prefers-reduced-motion` it shows the
  finished character with numbers, and Step still works.
- **Where:** tapping a chart cell opens a character **detail panel**, a `<dialog>`
  shown as a bottom sheet on mobile and centred on desktop. It holds the big
  character, romaji, the audio button and the stroke-order animation. It can also be
  opened from the flashcard back.
- **Data test:** every character used by `hiragana.json`/`katakana.json` has stroke
  data with at least 1 stroke and as many labels as strokes.

## Dependencies and performance

- No new dependencies.
- Data: two JSON files, ~210 items, ≈ 15 KB uncompressed — imported statically.
- Build before this feature: JS 321 KB (101 KB gzip). Estimated increase: < 25 KB.
  **Actual after implementation: 373 KB (116 KB gzip), +52 KB.** That is twice the
  estimate: the kana data (~25 KB), plus the chart, flashcard, quiz and dialog code
  and their CSS. Accepted, since 116 KB gzipped still loads quickly on mobile.
- Stroke data is a separate lazy chunk: 51 KB (15 KB gzip), loaded the first time a
  detail panel opens.

## Accessibility

- Every kana element has `lang="ja"`.
- Chart is a list of sections, each a `role="grid"`-free plain table
  (`<table>` with row/column headers a/i/u/e/o) so screen readers announce position.
- Quiz feedback is announced through an `aria-live="polite"` region ("Correct" /
  "Incorrect — the answer is shi").
- Focus moves to the next question's first control after **Next**; flashcards are
  fully keyboard-operable.
- Correct/incorrect use colour **and** an icon/text, not colour alone.
- Card flip animation is disabled under `prefers-reduced-motion`.

## Error handling

- Unknown script in URL → not-found page.
- Practice page opened with an empty selection (e.g. stored selection refers to rows
  that no longer exist) → falls back to all `basic` rows and says so.
- Stored progress corrupt → handled by `migrate()` (see *Stored state*).
- `localStorage` unavailable (private mode) → the app works; progress is not kept
  (existing `saveState` already swallows the error).

## Technical decisions and trade-offs

- **Selection in localStorage vs URL query.** URL would allow bookmarking a specific
  drill; rejected for now as unnecessary for a single user and it would make routes a
  larger contract.
- **Streak-based "known" vs spaced repetition (SM-2 / FSRS).** SRS is better for
  long-term retention but needs review scheduling UI and is overkill for 208 kana
  that most learners master in 1–2 weeks. The `ItemProgress` record has what a later
  SRS needs to start from (`lastSeen`, counts); adding SRS fields later means a v3
  migration, which is acceptable.
- **Pure logic in `src/lib/`** (quiz building, answer checking, progress update) so it
  is unit-tested without rendering; components stay thin.
- **Seeded shuffle** so tests are deterministic; the app seeds from `Date.now()`.

## Verification

Automated (Vitest + React Testing Library — harness already exists):

- `kana.test.ts` (data): IDs unique and match `^(hira|kata)-(ext-)?[a-z]+$`; `kana` is
  hiragana-only / katakana-only per file; `romaji` non-empty lowercase ASCII; group
  counts (46 / 25 / 33); every hiragana key has a katakana twin with identical
  `romaji`, `row`, `col`; no two items share a `(group,row,col)` cell.
- `progress.test.ts`: correct answer increments streak; wrong resets it; `isKnown` at
  streak 3; weighted picker favours weak items (with seeded random).
- `quiz.test.ts`: 20 questions or fewer when selection is small; 4 distinct choices
  including the answer; typed answers accept `si` for し, trim/lower-case input, reject
  `s`.
- `storage.test.ts`: v1 state migrates to v2 with locale kept; malformed progress
  entries dropped individually.
- Component tests: chart renders 46 basic cells; deselecting all disables start
  buttons; a full choice quiz runs to the result screen and records progress;
  flashcards "Again" re-queues the card; Vietnamese locale shows Vietnamese labels.

## Manual checks

- Chart layout on a phone (≈360–390 px) and desktop: cell size, gaps in や/わ rows,
  fixed start bar not covering content or the bottom navigation.
- Japanese glyph rendering on Windows, Android and iOS (font fallback in `--font-ja`).
- How the quiz feels: speed of answer → feedback → next, on touch and keyboard.
- Vietnamese labels fit in buttons and the mode picker.
- Dark mode colours for correct/incorrect feedback.

## Changes made for the kanji feature

Made by the kanji feature (`docs/features/kanji/design.md`, approved 2026-12-04); kana behaviour is
unchanged:

- `src/lib/quiz.ts` becomes generic over item type (kana passes `romaji`/`group`).
- `StrokeOrder` receives its stroke data from the caller instead of loading kana data
  itself.
- Flashcard/quiz strings shared with kanji (`kana.again`, `kana.next`, …) move to a
  `practice.*` key prefix.

## Not in scope

Handwriting input, spaced-repetition scheduling, export/import of
progress, vocabulary words built from kana.

## Observed Technical Debt

- None yet: the kana area is a placeholder (`src/features/kana/KanaPage.tsx`).
