# AGENTS.md

Guidance for AI coding agents (Claude Code, Codex, etc.) working in this repository.
Read this file before making changes. `REQUIREMENTS.MD` holds the original brief.

## What this project is

A personal web app for learning Japanese, following the lesson order of the
textbook **Minna no Nihongo** (みんなの日本語, Shokyu I & II — lessons 1–50).

Three learning areas:

1. **Kana** — Hiragana and Katakana (basic, dakuten/handakuten, yōon combinations).
2. **Kanji** — grouped by Minna no Nihongo lesson.
3. **Grammar** — grammar points grouped by JLPT level (N5–N1); N5/N4 points also carry
   their Minna no Nihongo lesson.

It is a **static, client-only** app: no server, no database, no accounts. All
learning content lives in JSON files bundled with the app. Learner progress lives in
the browser (`localStorage`).

The UI supports **English** and **Vietnamese**, and must work well on **mobile and
desktop**.

## Tech stack

| Concern | Choice |
|---|---|
| Language | TypeScript, `strict: true` |
| UI | React (function components + hooks only) |
| Build / dev server | Vite |
| Routing | React Router, **hash routing** (`/#/kanji/lesson/3`) so the build works on any static host without rewrite rules |
| Styling | CSS Modules + global CSS custom properties (design tokens) in `src/styles/` — mobile-first |
| i18n | Small in-house `I18nProvider` + `useT()` hook; UI strings in `src/i18n/{en,vi}.json` |
| Content | JSON files in `src/data/`, imported statically and typed via `src/types/` |
| Persistence | `localStorage`, behind one module (`src/lib/storage.ts`) |
| Tests | Vitest + React Testing Library |
| Package manager | **pnpm** |

**Do not add** a backend, a database, a hosted auth/analytics service, or a CSS/UI
framework (Tailwind, MUI, etc.) without a design doc approved via the `feature-spec`
skill. Prefer the platform and small focused code over dependencies.

## Commands

```bash
pnpm install       # install dependencies
pnpm dev           # start the Vite dev server
pnpm build         # typecheck + production build into dist/
pnpm preview       # serve the production build locally
pnpm test          # run Vitest once (includes data validation tests)
pnpm test:watch    # Vitest in watch mode
pnpm typecheck     # tsc --noEmit
pnpm lint          # ESLint
```

Before reporting any task as done, run `pnpm typecheck`, `pnpm lint` and `pnpm test`,
and report failures honestly with their output.

## Project structure

```
src/
  app/              # App shell, router, layout, navigation
  features/
    kana/           # Hiragana/Katakana: charts, drills, quiz
    kanji/          # Kanji by lesson: list, detail, flashcards, quiz
    grammar/        # Grammar by JLPT level: levels, point detail, quiz
    settings/       # Language switch, progress reset/export
  components/       # Shared presentational components (Card, Ruby, Button, ...)
  data/
    kana/           # hiragana.json, katakana.json
    kanji/          # lesson-01.json ... lesson-50.json, index.ts (lazy loader)
    strokes/        # kana.json (KanjiVG); kanji stroke files live in public/strokes/
    grammar/        # n5.json ... n1.json (lazy-loaded), summary.json, index.ts
  i18n/             # en.json, vi.json, I18nProvider, useT
  lib/              # storage.ts, quiz/shuffle helpers, progress logic (pure functions)
  styles/           # tokens.css, global.css
  types/            # TypeScript types for all JSON content and stored state
docs/
  features/<name>/design.md   # one design document per feature (see feature-spec)
```

Feature code lives under `src/features/<area>/`. Code shared by two or more features
moves to `src/components/` or `src/lib/`. Keep business logic (scoring, scheduling,
shuffling, progress) in pure functions in `src/lib/` so it can be unit-tested.

## Content data rules (`src/data/`)

The JSON files are the app's "database". Treat their shape as a contract.

- **Every JSON shape has a TypeScript type** in `src/types/`. Data is imported
  statically and typed; never `any`.
- **Stable IDs.** Every kana, kanji and grammar point has a string `id`
  (e.g. `"hira-ka"`, `"kanji-日"`, `"grammar-te-mo"`). Progress in
  `localStorage` is keyed by these IDs: **renaming or removing an ID orphans the
  learner's progress.** Treat an ID change like a schema migration.
- **Translatable text is an object with both locales**: `{ "en": "...", "vi": "..." }`.
  Both keys are required; an empty string is not allowed. Japanese text (kana, kanji,
  example sentences) is never translated — it is a plain string.
- **Readings**: kanji `onyomi` in katakana, `kunyomi` in hiragana; romaji where
  shown uses Hepburn.
- **Lessons** are integers `1–50`, matching Minna no Nihongo lesson numbers.
- **Kanji sources — both are used**: kanji from the companion kanji book
  (*Minna no Nihongo Shokyu Kanji*) **and** kanji appearing in each main lesson's
  vocabulary. Each kanji has `sources: { book?, vocab? }` (lesson numbers) and lives
  in the file of its **first** lesson, `min(book, vocab)`. One entry per kanji, ID
  `kanji-<character>`. Full shape: `src/types/kanji.ts` and
  `docs/features/kanji/design.md`.
- **Hán Việt readings** (`hanViet`, upper case) are stored on kanji and shown **only in
  the Vietnamese interface**. They are written by hand, not generated.
- **Adding kanji**: write entries with empty `onyomi`/`kunyomi`/`strokeCount`, run
  `node scripts/fill-kanji.mjs <kanjidic2.xml>` to fill them, review the readings, then
  generate stroke files with `node scripts/build-strokes.mjs kanji <kanjivg-svg-folder>`.
  Unreviewed lessons are tracked in `docs/features/kanji/content-review.md`.
- **Data validation tests** (`src/data/*.test.ts`) check every file against its
  type's rules: required fields, both locales present, unique IDs, lesson range,
  no duplicate kanji across lessons. Adding a data file means it is covered by these
  tests automatically — keep them passing.

### Copyright

Minna no Nihongo is a copyrighted textbook (3A Corporation). Use it **only as the
syllabus** — which kanji and grammar points belong to which lesson. **Do not copy**
its example sentences, dialogues, explanations or exercises verbatim. Write original
examples and explanations.

## Internationalisation (English + Vietnamese)

- No hard-coded user-facing strings in components. Use `t("key")` from `useT()`.
- Every key must exist in **both** `en.json` and `vi.json` (a test enforces this).
- Content translations come from the data files' `{ en, vi }` objects, read via a
  helper (`pickLocale(text, locale)`), not from `en.json`/`vi.json`.
- The selected language is stored in `localStorage`, not in the URL. Default:
  the browser language if it starts with `vi`, otherwise English.
- Vietnamese text is longer than English and has diacritics — check layouts in both.

## Persistence (`localStorage`)

- All reads/writes go through `src/lib/storage.ts`. Components never touch
  `localStorage` directly.
- Stored state is one versioned object (`{ version: number, ... }`) under the key
  prefix `lja:`. When its shape changes, bump `version` and add a migration in
  `storage.ts` — never silently drop a learner's progress.
- Reading must tolerate missing, corrupt or older data (fall back to defaults).

## UI and accessibility

- Mobile-first; must work from 360 px wide up to desktop. No horizontal scrolling.
- Touch targets ≥ 44 px. Quizzes must be fully usable with keyboard on desktop.
- Furigana via semantic `<ruby>`/`<rt>` (shared `Ruby` component).
- Set `lang="ja"` on Japanese text so the correct font and screen-reader voice are used.
- Respect `prefers-color-scheme` and `prefers-reduced-motion`.

## Code conventions

- Function components and hooks; no class components.
- Named exports; one component per file; file name = component name (`KanjiCard.tsx`).
- Co-locate tests: `Foo.tsx` → `Foo.test.tsx`.
- Prefer explicit types at module boundaries; let inference handle the rest.
- No `any`, no non-null `!` assertions on data lookups — handle the missing case.
- Keep components small; extract logic to hooks or `src/lib/`.

## Workflow

- **Design before wide changes.** Use the `feature-spec` skill
  (`.claude/skills/feature-spec/SKILL.md`) before implementing a new feature or any
  change to a data shape, stored-state shape, routes, i18n structure or
  dependencies. Design docs live in `docs/features/<name>/design.md`.
- Small fixes (typos, styling, bug fixes matching an existing design) need no spec.
- Run the app (`pnpm dev`) and exercise a change before calling it done.

## Git

- **Never commit or push without explicit permission from the user.** Approval of a
  design is not permission to commit.
- Commit and push directly to `main`; don't create feature branches.
- Never commit `node_modules/`, `dist/`, or secrets.
- Commit messages: imperative mood, short summary line (e.g. `Add katakana quiz`).
