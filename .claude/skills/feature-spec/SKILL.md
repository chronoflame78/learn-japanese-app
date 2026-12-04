---
name: feature-spec
description: Produce or amend the design specification for a new or changed feature, then stop for human approval before writing any implementation code. Use when a change touches the shape of the JSON content in src/data/ or its types in src/types/, item IDs, the localStorage state shape, routes, the i18n structure (en/vi), a new dependency, or adds a new learner-facing capability (a new study mode, quiz type, content area or setting). Skip for typo fixes, styling tweaks, copy/translation changes, adding content entries that fit the existing data shape, config changes, bug fixes that make the code match what design.md already says, and refactors that leave documented behavior and structure intact.
---

# Feature specification workflow

Before writing implementation code for a change with wide blast radius, the feature's
design document must be current and approved.

```
docs/features/<feature-name>/design.md
```

Use a descriptive kebab-case folder name: `kana-chart`, `kana-quiz`, `kanji-lessons`,
`kanji-flashcards`, `grammar-lessons`, `progress-tracking`, `i18n`, `settings`.

One document. One gate. That is the whole process.

## When this applies

**Blast radius is the test — not diff size, and not whether a document happens to
mention the thing you are changing.**

Invoke this skill when the change touches any of:

- **the content data shape** — a field, type or file layout in `src/data/` and its
  type in `src/types/`: adding/removing/renaming a field, changing a field from a
  string to `{ en, vi }`, splitting or merging files. Every JSON file, every
  component reading it and the data-validation tests depend on it;
- **item IDs** — the ID scheme or any existing ID. Saved progress is keyed by ID;
  changing one orphans the learner's progress;
- **stored state in `localStorage`** — anything `src/lib/storage.ts` persists: its
  shape, keys, version, or a migration. The learner's browser already holds data in
  the old shape;
- **routes** — hash URLs (`/#/kanji/lesson/3`). Bookmarks and browser history depend
  on them;
- **i18n structure** — how locales are chosen, stored or looked up; adding a locale;
  restructuring `en.json`/`vi.json` keys (not merely editing a string);
- **dependencies** — any new runtime dependency, or a dev tool that changes the build
  or test setup. Bundle size and load time on mobile matter;
- **a new learner-visible capability** — a study mode, quiz type, content area,
  setting, audio, offline/PWA support, import/export.

A wide change with a small diff needs the skill. A narrow change with a large diff
does not. Adding an optional `hanViet` field to kanji is wide (type + 50 data files
+ validation tests + kanji card + both locales); restyling the kanji card is not.
Adding 30 new kanji entries to `lesson-12.json` in the existing shape is narrow.

**Genuinely exempt** — make the change, and correct any line in `design.md` it
falsifies, in the same change:

- typo, copy and translation fixes; styling and layout adjustments; config changes;
- adding or correcting content entries that fit the existing data shape;
- **bug fixes that make the code match what `design.md` already says** — the document
  is already right, so there is nothing to approve;
- refactors that leave documented behavior *and* documented structure intact.

That last qualifier matters: `design.md` describes structure, so a refactor with zero
behavior change can still make it wrong. Moving quiz scoring from a component into
`src/lib/quiz.ts` invalidates a sentence saying the component scores answers itself.
Correct the sentence.

If it is genuinely ambiguous, ask. Do not run a spec pass to authorize a two-line fix.

### Which path

| Situation | What to do |
|---|---|
| Changing a feature with `docs/features/<name>/design.md` | **Amend it in place.** Do not create a second folder. |
| New capability, large enough to stand alone | Create `docs/features/<name>/design.md`. |
| Changing an area with no document yet | Ask: document current behavior first, or write a fresh document covering only the new scope. Do not silently pick. |

A change spanning several features amends each affected `design.md`, and says so in
the approval summary.

## Step 1 — Understand the existing code

Before writing anything:

- Read `AGENTS.md`, inspect the parts of the codebase the change will touch, and
  **read the relevant `design.md` files in full**. A change described against a
  misremembered baseline is worse than no change.
- Identify existing types, data files, components, hooks and `src/lib/` helpers
  **to reuse**.
- Trace who *else* depends on the thing you are changing. Most of the value of this
  step is finding what a change silently breaks:
  - components, hooks and tests that read a data field you rename or remove (`grep`
    the field name across `src/`);
  - every data file that must change with a type (`src/data/<area>/*.json`), and the
    data-validation tests that enforce it;
  - progress already saved in `localStorage` under the current shape or IDs, and
    the migration in `storage.ts` that must carry it forward;
  - routes that bookmarks or in-app links point at;
  - both locales: new UI strings in `en.json` **and** `vi.json`, new content text as
    `{ en, vi }`, and layouts with longer Vietnamese text;
  - mobile and desktop layouts of every screen the change touches.

Prefer existing project conventions (see `AGENTS.md`). Avoid new dependencies and
architectural changes the work does not require. The app stays static and
client-only: no server, no database, no external service.

## Step 2 — Write or amend `design.md`

Open the document with the section that does the most work.

### `Decisions & open questions`

Every product, learning-design or data decision the change forces, stated plainly,
at the top.

- Decisions you made yourself, each with a one-line reason.
- **Open questions** you could not answer from the code — asked as questions, not
  buried as assumptions. Typical ones here: Which Minna no Nihongo lessons does this
  cover? Is this text translated (`{ en, vi }`) or Japanese-only? Is romaji shown, and
  when? How is an answer judged correct (exact, kana-insensitive, accepts variants)?
  Does this count toward progress, and how? What do existing items with no value show?

An invented decision that reaches implementation is far more expensive than a flagged
gap. When two readings of an answer lead to materially different work, say so and give
the cost of each before proceeding.

### The rest of the document

Cover what applies; omit headings that don't.

- **Existing architecture involved**, with file paths (line numbers where they help).
- **Approach**, and files reused versus created.
- **Content data** — JSON shape and TypeScript type added or changed (fields, types,
  required/optional, which are `{ en, vi }`), file layout in `src/data/`, ID scheme,
  and a short example entry.
- **Data changes and backfill** — which existing data files must change, how (by
  hand, script), and what existing entries show until filled in.
- **Stored state** — what is persisted in `localStorage`, its shape, the `version`
  bump, and the migration from the previous version (what happens to existing
  progress). Reading must survive missing or corrupt data.
- **Routes** — new or changed hash URLs, and what happens to old bookmarks.
- **Screens and interaction** — what the learner sees and does, on mobile and on
  desktop; keyboard behavior for quizzes; empty, loading and finished states.
- **i18n** — new UI string keys, content fields needing both locales, anything
  locale-specific (e.g. Hán Việt readings only shown in Vietnamese).
- **Dependencies and performance** — any new package and why the platform isn't
  enough; bundle size before/after (`pnpm build` output); how content is loaded
  (static import vs lazy-loaded per lesson).
- **Accessibility** — `lang="ja"`, `<ruby>` furigana, focus management, contrast,
  reduced motion.
- **Error handling** — missing content, unknown lesson or ID in a URL, empty
  selections, corrupt stored state.
- **Technical decisions and trade-offs.**

Mermaid diagrams only where they beat prose. Prefer the **simplest design** that
works and matches the current codebase. Record what a change *breaks*, not only what
it adds.

Content must follow Minna no Nihongo's **syllabus only**. Do not paste the
textbook's sentences, dialogues or explanations into a design or data example; write
original ones (see `AGENTS.md`, *Copyright*).

### `Manual checks`

A short bullet list, at the end, of what a human has to look at to know the change
worked — things that genuinely need eyes: layout on a phone and on desktop, how a
quiz feels to use, Japanese font rendering and furigana alignment, how the
Vietnamese text fits.

Anything checkable **without** a human goes in an automated test instead (see
*Verification*). Don't list it here.

### `Observed Technical Debt`

A record of the current implementation, at the end of the document. Leave it alone
unless the change resolves an item — then mark that item resolved and note what fixed
it. Do not add aspirational entries.

## 🛑 The gate — stop here

Write **only** `design.md`. Do not write implementation code.

Report:

- the file(s) created or amended, **as a diff, not a description**:

```
docs/features/kanji-lessons/
  design.md  + optional `hanViet` field on Kanji (shown only in vi locale)
             ~ kanji card layout (Hán Việt under meaning)
             − tech-debt item 2 — resolved by this change
```

- the approach in a few lines, and the main alternative rejected;
- what is reused versus what is new;
- content-data, ID and stored-state impact (including migration of saved progress);
- route impact, and any new dependency with its size;
- every **open question**, asked plainly;
- anything this will collide with in the existing app.

Then wait. Approval must be explicit — "looks good", "approved", "continue". Silence
is not approval, and neither is a question about the document.

Until approved, do not: modify application code · change data shapes or types ·
edit data files beyond the design's example · add routes or components · install
dependencies · refactor unrelated code.

## Step 3 — Implement, after approval

1. Re-read `design.md`. It is the source of truth.
2. Implement it. Reuse existing patterns.
3. If a data shape changed: update the type in `src/types/`, every affected file in
   `src/data/`, and the data-validation tests, in the same change.
4. If stored state changed: bump the version and add the migration in
   `src/lib/storage.ts`, with a test that loads the previous shape.
5. Add or extend tests (see *Verification*).
6. Run `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`; if a dependency was
   added, report the bundle size from the build output before and after.
7. **Run the app and exercise the change** — `pnpm dev`, in both English and
   Vietnamese, at a phone width and a desktop width. This is the step that finds bugs.
   Documents do not.
8. Report results honestly, with the output of anything that failed, and say
   explicitly which `Manual checks` were not verified.
9. **Don't commit.** Ask the user for permission first and wait for an explicit yes
   (`AGENTS.md`, *Git*). Approval of the design is not permission to commit.

If implementation reveals the design is wrong: stop, say so, amend `design.md`, and
get approval for the deviation. Do not quietly diverge.

## Verification

**Do not write prose test cases.** They do not get run, and writing them crowds out
the checks that would.

Vitest and React Testing Library are the test harness (`pnpm test`). Playwright
(end-to-end) is not set up; the first feature that needs it proposes adding it in its
design doc.

- **Content data** → data-validation tests: required fields, both locales non-empty,
  unique IDs, valid lesson numbers, no kanji duplicated across lessons, readings in
  the right script.
- **i18n** → a test that `en.json` and `vi.json` have the same keys.
- **Logic** (quiz generation, answer checking, scoring, progress, storage migrations)
  → Vitest unit tests on the pure functions in `src/lib/`.
- **Components and flows** (a quiz runs to completion, the language switch changes
  the text, a lesson page renders its items) → React Testing Library.
- **Needs a human looking at the screen** → a `Manual checks` bullet in `design.md`.

If a test harness the change needs doesn't exist yet, say so in the design and ask
whether to add it; don't silently skip the test.

## Retroactively documenting undocumented code

Distinct from the workflow above: capturing a feature that already exists, with **no
change being made to it**. Do not do this unprompted — it is a large amount of work and
only useful when asked for.

- Describe what the code **currently does**, not what it should do. Prefer
  implementation evidence over assumption; do not infer behavior from a filename.
- Mark anything you cannot confirm from the code as **Unknown / needs confirmation**.
- Keep known problems out of the main description, in `Observed Technical Debt` at the
  end, so the current design reads straight.
- Change no application code.
