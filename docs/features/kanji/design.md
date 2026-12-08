# Kanji — by Minna no Nihongo lesson

Status: **approved 2026-12-04**

Study kanji in Minna no Nihongo lesson order (lessons 1–50). Each kanji comes from
the companion kanji book, from a lesson's vocabulary, or from both. Each kanji has
meanings in English and Vietnamese, on'yomi and kun'yomi, Hán Việt (Vietnamese
interface only), example words, and stroke order. Practise with flashcards and
quizzes; progress is saved in the browser like kana.

## Decisions & open questions

### Decisions

1. **One entry per kanji, recording both sources:**
   `sources: { book?: number; vocab?: number }`, at least one present. *Why:* a kanji
   is often met in a lesson's vocabulary before the kanji book teaches it (or the
   other way round). One entry means one progress record and no duplicates.
2. **An entry lives in the file of its *first* lesson**
   (`min(book, vocab)` → `src/data/kanji/lesson-NN.json`). A lesson page shows every
   kanji whose `book` **or** `vocab` equals that lesson, each tagged with a badge
   ("Kanji book" / "Vocabulary"). *Why:* it keeps the `lesson-01…50.json` layout from
   `AGENTS.md` and its "no kanji in two files" rule, and a kanji still shows on both
   lessons that use it.
3. **ID = `kanji-<character>`** (e.g. `kanji-日`). *Why:* unique by definition,
   readable, and never needs renaming. Progress uses the existing shared
   `progress` map; no new progress shape.
4. **Hán Việt is stored on every kanji (`hanViet: string[]`, e.g. `["NHẬT"]`) and
   shown only when the interface is Vietnamese** — on the card, detail page,
   flashcard back, and as an extra quiz mode (decision 8). Upper case, as Vietnamese
   kanji materials usually write it.
5. **Readings:** `onyomi` in katakana and `kunyomi` in hiragana, as `AGENTS.md`
   requires. Okurigana is marked with a dot, KANJIDIC-style (`た.べる` → shown as
   た<span>べる</span> with the okurigana dimmed). Only common readings are listed,
   not every dictionary reading.
6. **Example words (1–3 per kanji)** with reading and `{ en, vi }` meaning, preferring
   words from the Minna vocabulary of that lesson or earlier. The word list is
   syllabus; the meanings are written for this app, not copied from the textbook.
7. **Stroke order reuses `StrokeOrder`** with KanjiVG data, which covers kanji too
   (same licence, already credited). Kanji stroke data is much larger than kana, so
   it ships as **one small JSON file per character in `public/strokes/`**, fetched
   when a detail opens, not a single bundle chunk (~1 MB for ~500 kanji).
8. **Quiz modes — all multiple choice (4 options):**
   - kanji → meaning (meaning in the interface language)
   - meaning → kanji
   - example word → reading (pick the hiragana reading)
   - kanji → Hán Việt — **Vietnamese interface only**; hidden in English.

   No typing mode. *Why:* typing kana needs an IME or romaji-to-kana conversion,
   which is a separate piece of work (see *Not in scope*).
9. **Practice selection = a set of lessons plus a source filter** (both / kanji book
   only / vocabulary only), remembered in `localStorage`. Default: lesson 1, both.
   Quiz length and weighting are the same as kana (20 questions; weak items first;
   "known" = 3 correct in a row).
10. **All kanji data loads lazily as one chunk** when the learner first opens the
    kanji area (estimated ~250 KB raw / ~60 KB gzip for ~500 kanji). *Why:* a lesson
    page needs entries from earlier files anyway (decision 2), and one chunk is
    simpler than per-lesson loading. It never touches the initial bundle.
11. **Data is produced by a fill-in script, then hand-edited.**
    `scripts/fill-kanji.mjs` fills only *empty* fields (on/kun readings, stroke count,
    English meaning candidates) from **KANJIDIC2** (EDRDG, CC BY-SA 4.0), and never
    overwrites a value. Everything else is written by hand (by me, for you to review):
    meanings in both languages, examples, and **Hán Việt**.
    *Changed during implementation:* Hán Việt was planned to come from Unihan's
    `kVietnamese` field. Tried and rejected: Unihan has no entry for Japanese
    simplified forms (学, 国, 来… 34 of the first 169 kanji), and its first reading is
    often a Nôm reading rather than Hán Việt (行 HÀNG instead of HÀNH, 年 NÊN, 女 NỮA,
    子 TÍ, 強 CÀNG). Readings from KANJIDIC2 were also corrected by hand for ~80 kanji
    (rare or archaic readings removed, common ones added).
12. **Content plan (answered 2026-12-04):** I draft lessons 1–5 now (kanji-book and
    vocabulary lists, meanings, examples); the rest are added lesson by lesson later,
    using your lists where you have them. **Kanji-book lesson numbers in the draft are
    my best guess and are likely to contain mistakes.** Every drafted lesson is listed
    in `docs/features/kanji/content-review.md` until you've checked it.
13. **Dictionary downloads approved (2026-12-04):** KANJIDIC2, Unihan and KanjiVG files go
    to a scratch folder outside the repo; only generated output is committed.
14. **You review the Vietnamese meanings** as each lesson lands (tracked in the same
    review file).
15. **Kanji → Hán Việt quiz mode is kept** (Vietnamese interface only).

### Open questions

None.

## Existing architecture involved

- `src/features/kanji/KanjiPage.tsx` — placeholder ("Coming soon") at `/kanji`.
- `src/app/routes.tsx` — kana routes show the pattern (`kana/:script/quiz`).
- `src/lib/storage.ts` — `AppState` v2: `settings`, `progress` (shared, keyed by ID),
  `kana.selection`. `migrate()` already upgrades v1 → v2.
- `src/lib/progress.ts` (`recordAnswer`, `itemStatus`, `pickWeighted`, `countKnown`)
  and `src/lib/shuffle.ts` — not kana-specific; reused as is.
- `src/lib/quiz.ts` — `buildQuestions`/`makeChoices` are typed to `Kana`. They get
  generalised (see *Approach*).
- `src/components/StrokeOrder.tsx` — reads strokes through `useKanaStrokes()`
  (`src/lib/strokes.ts`), a single lazily imported kana JSON file.
- `src/components/` — `ChoiceButton`, `ProgressBar`, `SpeakButton`, `Button` are
  reused unchanged.
- `src/features/kana/KanaDetailDialog.tsx`, `FlashcardsPage.tsx`, `QuizPage.tsx` —
  the patterns the kanji screens follow.
- `src/i18n/pickLocale.ts` — exists but is unused so far; kanji is its first user.

## Approach

**Reuse by generalising, not copying:**

- `src/lib/quiz.ts`: make `makeChoices`/`buildQuestions` generic over
  `{ id: string }` with an `answerKey(item)` function (the value that must be distinct
  among choices) and a `groupKey(item)` for "prefer similar distractors". Kana passes
  `romaji`/`group`; kanji passes the meaning (or reading/Hán Việt) and the lesson.
  Kana behaviour and tests stay the same.
- `src/components/StrokeOrder.tsx`: takes stroke data as a prop (or a loader) instead
  of calling `useKanaStrokes()` itself. Kana passes its bundled data; kanji fetches
  `public/strokes/<hex>.json`. The animation code is unchanged.
- `scripts/build-kana-strokes.mjs` → `scripts/build-strokes.mjs`, with a mode for writing
  one file per character. Kana output is unchanged.

Files created:

```
src/types/kanji.ts
src/data/kanji/lesson-01.json … lesson-NN.json     (first batch: 01–05, per open question 1)
src/data/kanji/kanji.test.ts                         data validation
src/lib/kanji.ts                                     load (lazy), by lesson, selection filter, okurigana split
src/lib/kanji.test.ts
src/lib/kanjiStrokes.ts                              fetch + cache public/strokes/<hex>.json
public/strokes/<hex>.json                            one per kanji (KanjiVG, CC BY-SA 3.0)
scripts/fill-kanji.mjs                               fills empty fields from KANJIDIC2 + Unihan
src/features/kanji/KanjiHomePage.tsx                 lesson list + practice selection
src/features/kanji/KanjiLessonPage.tsx               kanji of one lesson
src/features/kanji/KanjiDetailPage.tsx               one kanji
src/features/kanji/KanjiCard.tsx                     grid tile
src/features/kanji/Readings.tsx                      on/kun/Hán Việt display with okurigana
src/features/kanji/KanjiFlashcardsPage.tsx
src/features/kanji/KanjiQuizPage.tsx
src/features/kanji/useKanjiData.ts                   suspense-free loading hook
src/features/kanji/useKanjiActions.ts
src/features/kanji/*.module.css, *.test.tsx
```

Files changed: `src/lib/quiz.ts` (+tests), `src/components/StrokeOrder.tsx`,
`src/lib/strokes.ts`, `src/lib/storage.ts` (+tests), `src/app/routes.tsx`,
`src/i18n/en.json`, `src/i18n/vi.json`, `src/features/settings/SettingsPage.tsx`
(KANJIDIC2 credit), `README.md`, `AGENTS.md` (data rules: kanji shape).
`src/features/kanji/KanjiPage.tsx` is removed.

## Content data

```ts
// src/types/kanji.ts
import type { LocalizedText } from "./i18n";

export interface KanjiExample {
  word: string;            // "日本"
  reading: string;         // "にほん" (hiragana; katakana allowed for loanword parts)
  meaning: LocalizedText;  // { en: "Japan", vi: "Nhật Bản" }
}

export interface Kanji {
  id: string;              // "kanji-日" — stable
  kanji: string;           // "日" (exactly one character)
  sources: { book?: number; vocab?: number }; // lessons 1–50, at least one
  meaning: LocalizedText;  // short glosses: { en: "day; sun", vi: "ngày; mặt trời" }
  onyomi: string[];        // katakana: ["ニチ", "ジツ"]
  kunyomi: string[];       // hiragana, "." before okurigana: ["ひ", "か"]
  hanViet: string[];       // ["NHẬT"] — shown only in the vi interface
  strokeCount: number;
  examples: KanjiExample[]; // 1–3
}
```

Example entry (original glosses; 日 is in early Minna vocabulary, e.g. 日本, 日曜日):

```json
{
  "id": "kanji-日",
  "kanji": "日",
  "sources": { "vocab": 1, "book": 3 },
  "meaning": { "en": "day; sun", "vi": "ngày; mặt trời" },
  "onyomi": ["ニチ", "ジツ"],
  "kunyomi": ["ひ", "か"],
  "hanViet": ["NHẬT"],
  "strokeCount": 4,
  "examples": [
    { "word": "日本", "reading": "にほん", "meaning": { "en": "Japan", "vi": "Nhật Bản" } },
    { "word": "日曜日", "reading": "にちようび", "meaning": { "en": "Sunday", "vi": "Chủ nhật" } }
  ]
}
```

(The `sources` lesson numbers above only show the shape; real values come from open
question 1.)

## Stored state

`AppState` **version 2 → 3**:

```ts
kanji: {
  selection: {
    lessons: number[];                     // e.g. [1, 2, 3]
    source: "both" | "book" | "vocab";
  };
}
```

- **Migration v2 → v3:** keep everything; add `kanji.selection = { lessons: [1], source: "both" }`.
  Existing kana progress is untouched (test loads a v2 fixture).
- Kanji progress goes into the existing `progress` map under `kanji-…` IDs; no shape
  change. ~500 more entries × ~60 bytes ≈ 30 KB, well within limits.
- Invalid lesson numbers in the stored selection are dropped; an empty result falls
  back to `[1]` with the same notice kana uses.
- A "Reset kanji progress" control on the kanji home page, removing only `kanji-*`
  entries (same in-page confirm pattern as kana).

## Routes

| URL | Screen |
|---|---|
| `/#/kanji` | Lesson list (1–50) with kanji count and "N known"; practice selection |
| `/#/kanji/lesson/:n` | Kanji of lesson `n` (book + vocabulary), grid of cards |
| `/#/kanji/k/:kanji` | One kanji, e.g. `/#/kanji/k/日` (encoded in the URL) |
| `/#/kanji/flashcards` | Flashcards over the current selection |
| `/#/kanji/quiz?mode=meaning\|kanji\|reading\|hanviet` | Quiz over the current selection |

`/kanji` already exists. Unknown lesson, unknown kanji → not-found page.
`mode=hanviet` in the English interface falls back to `meaning`. Lessons with no data
yet are listed but disabled ("coming soon").

## Screens and interaction

**Kanji home** — a list of lessons 1–50, each row: lesson number, kanji count (book /
vocab), known count with a thin progress bar, and a checkbox to include it in
practice. Above it: the source filter (both / book / vocab) and **Flashcards** /
**Quiz** (mode picker) in the same sticky start bar as kana. Lessons without data are
greyed out and can't be selected.

**Lesson page** — heading "Lesson 3", previous/next lesson links, grid of kanji cards
(3 columns on a phone, 6 on desktop). Card: large kanji, short meaning (interface
language), Hán Việt under it in the Vietnamese interface, source badges, status dot.
Buttons to practise just this lesson (sets the selection to this lesson and starts).

**Kanji detail** — big kanji + stroke-order animation (`StrokeOrder`), meaning,
readings (on'yomi / kun'yomi with dimmed okurigana; Hán Việt in Vietnamese only;
each reading row has a 🔊 button that reads all its readings and a **Romaji** toggle
that shows Hepburn romaji under each reading, converted from the kana by
`src/lib/romaji.ts` — not stored in the data, not remembered between visits),
stroke count, sources ("Kanji book: lesson 3 · Vocabulary: lesson 1" as links), example
words with furigana (`<ruby>`) and a 🔊 button each (reads the word), and
previous/next kanji within the lesson.

**Flashcards** — like kana: front = kanji; back = meaning, readings, Hán Việt
(Vietnamese), first example word. Again / Got it, same keys.

**Quiz** — like the kana choice quiz: 4 options, keys 1–4, Enter for next, result
screen with "Retry missed". For "meaning → kanji" the options are kanji; for "word →
reading" the prompt is an example word and options are readings of other example words.

## i18n

New UI keys (both files): `kanji.lesson` ("Lesson {n}"), `kanji.lessons`,
`kanji.knownCount`, `kanji.count` ("{book} book · {vocab} vocabulary"),
`kanji.source.both|book|vocab`, `kanji.badge.book|vocab`, `kanji.onyomi`,
`kanji.kunyomi`, `kanji.hanViet`, `kanji.strokes` ("{n} strokes"), `kanji.examples`,
`kanji.sourcesLine`, `kanji.prevLesson`, `kanji.nextLesson`, `kanji.practiseLesson`,
`kanji.comingSoon`, `kanji.mode.meaning|kanji|reading|hanviet`, `kanji.whichMeaning`,
`kanji.whichKanji`, `kanji.whichReading`, `kanji.whichHanViet`, `kanji.reset`,
`kanji.resetConfirm`. Quiz/flashcard strings shared with kana (`kana.again`,
`kana.next`…) move to a neutral `practice.*` prefix. That's a key rename inside
`en.json`/`vi.json`; kana components are updated in the same change.

Content: `meaning` and example `meaning` are `{ en, vi }`, read with `pickLocale`.
`hanViet` is Vietnamese-only by display rule, not a translation.

## Dependencies and performance

- No new npm dependencies.
- Kanji data: one lazy chunk, est. ~250 KB raw / ~60 KB gzip at 50 lessons.
  **Actual for lessons 1–5 (169 kanji): 56 KB raw / 12 KB gzip.**
- Initial bundle, estimated +15–20 KB. **Actual: 373 → 399 KB (+25 KB; gzip 116 →
  121 KB)**, which includes the shared refactors.
- Stroke files: ~2–4 KB each, fetched per kanji and cached by the browser (169 files).
- Lesson grid at 50+ cards: plain DOM, no virtualisation needed.

## Accessibility

- `lang="ja"` on kanji, readings and example words; `lang="vi"` on Hán Việt.
- Furigana via `<ruby>`/`<rt>` (new shared `Ruby` component, as `AGENTS.md` anticipates).
- Lesson checkboxes have visible labels; disabled lessons say "coming soon" to screen readers.
- Quiz accessibility same as kana (live region, focus moves, keyboard).

## Error handling

- Kanji data chunk fails to load → message with a "Try again" button.
- Stroke file missing or fails → detail shows "Stroke order could not be loaded";
  the rest of the page works.
- Unknown `:n` (not 1–50) or kanji not in the data → not-found page.
- Selection includes lessons without data → those are ignored; if nothing remains,
  fall back to lesson 1 with a notice.
- Too few items for 4 distinct choices (e.g. a one-kanji selection) → distractors come
  from all loaded kanji, as kana does with the whole script.

## Technical decisions and trade-offs

- **First-appearance files vs a single `kanji.json`.** One file would be simpler to
  load but awkward to review and edit lesson by lesson. Per-lesson files match how
  content will be added and checked.
- **Per-character stroke files vs one chunk.** One chunk (like kana) would be ~1 MB;
  per-character files keep each detail view at a few KB. Cost: a second loader.
- **No typing mode.** Typing readings means romaji→kana conversion (or relying on an
  IME), and accepting multiple readings per kanji; worth its own design later.
- **Generalising `quiz.ts` now** touches kana code (with its tests as a safety net)
  instead of duplicating it for kanji, and then again for grammar.

## Verification

Automated (Vitest + RTL):

- `kanji.test.ts` (data): unique IDs equal `kanji-` + `kanji`; `kanji` is one CJK
  character; each kanji appears in exactly one file, and that file's number = `min(book, vocab)`;
  lessons in 1–50; `meaning`/example meanings have non-empty `en` and `vi`; `onyomi`
  katakana-only, `kunyomi` hiragana (+ `.`) only; `hanViet` non-empty; examples 1–3
  and each `word` contains the kanji; a stroke file exists for every kanji with
  `strokes.length === strokeCount`.
- `quiz.test.ts`: existing kana tests still pass after generalising; kanji choices
  have 4 distinct meanings; `hanviet` mode falls back in `en`.
- `storage.test.ts`: v2 → v3 keeps kana progress and locale; bad lessons dropped.
- `kanji.test.ts` (lib): lesson filter returns book + vocab kanji for a lesson;
  okurigana split (`た.べる` → `た` + `べる`).
- Components: lesson page shows the badges; Hán Việt visible only in `vi`; a quiz runs to
  the result screen; detail page renders examples as `<ruby>`; unknown kanji → not found.

## Manual checks

- Lesson grid and detail page on a phone and on desktop, in both languages.
- Kanji glyph rendering (Japanese vs Chinese glyph forms) on Windows, Android, iOS:
  `lang="ja"` should select Japanese forms.
- Furigana alignment above example words.
- Vietnamese meanings read naturally (open question 3).
- Stroke animation for long kanji (10+ strokes): pacing feels right.

## Not in scope

Typing readings (romaji→kana), spaced-repetition scheduling, handwriting practice,
radicals/components breakdown, JLPT tags, vocabulary as its own study area.

## Observed Technical Debt

1. **Practice page logic is duplicated** between kana and kanji:
   `src/features/kana/FlashcardsPage.tsx` ↔ `src/features/kanji/KanjiFlashcardsPage.tsx`
   and `src/features/kana/QuizPage.tsx` ↔ `src/features/kanji/KanjiQuizPage.tsx` (deck
   handling, keyboard shortcuts, focus, session state). Shared styles and `QuizResult`
   were extracted; the stateful logic was not.
2. **Kanji-book lesson assignments for lessons 1–5 are unverified guesses**, and all
   drafted content awaits review (`docs/features/kanji/content-review.md`).
3. **Credit lines with links** in `src/features/settings/SettingsPage.tsx` are built by
   splitting a translated string around the source name, which breaks if a
   translation leaves the name out.
