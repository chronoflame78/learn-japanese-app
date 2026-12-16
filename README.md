# Learn Japanese

A personal web app for learning Japanese — kana, kanji and grammar — following the
lesson order of **Minna no Nihongo** (みんなの日本語, lessons 1–50).

Runs entirely in the browser: no server, no database, no account. Content ships as
JSON files; your progress is saved in your browser. Works on mobile and desktop, in
**English** or **Vietnamese** (Tiếng Việt).

> Status: early development. Kana is built; kanji has lessons 1–5 (draft content,
> being checked); grammar has N5–N1 (draft content, being checked). See `docs/features/` for each feature's design.

## Features

### Kana — Hiragana & Katakana
- Charts for basic kana, dakuten/handakuten (が, ぱ…), combinations (きゃ, しゅ…) and extended katakana (ファ, ティ…)
- Stroke-order animation and pronunciation (using the device's Japanese voice) for every character
- Flashcards and multiple-choice / typed-romaji quizzes
- Pick which rows to practise; track which characters you know

### Kanji
- Kanji grouped by Minna no Nihongo lesson
- Meaning (EN/VI), on'yomi, kun'yomi, Hán Việt reading, example words with furigana
- Flashcards and quizzes per lesson or across lessons

### Grammar
- Grammar points from JLPT N5 to N1; N5/N4 also grouped by Minna no Nihongo lesson
- Pattern, short and detailed explanations in English and Vietnamese, original example
  sentences with furigana
- Fill-in-the-blank and pattern → meaning quizzes

### General
- English / Vietnamese interface
- Progress stored locally in the browser (with export/reset in Settings)
- Responsive, mobile-first layout; keyboard-friendly quizzes on desktop

## Tech stack

React · TypeScript · Vite · React Router (hash routing) · CSS Modules · Vitest · pnpm

## Getting started

Requirements: Node.js 20+ and pnpm.

```bash
pnpm install
pnpm dev        # http://localhost:5173
```

Other scripts:

| Command | Does |
|---|---|
| `pnpm build` | Typecheck and build static files into `dist/` |
| `pnpm preview` | Serve the production build locally |
| `pnpm test` | Run unit and data-validation tests |
| `pnpm typecheck` | Type-check without emitting |
| `pnpm lint` | Lint the code |

## Deploying

`pnpm build` produces a static site in `dist/`. Because the app uses hash routing,
it can be hosted anywhere static files are served (GitHub Pages, Netlify, Cloudflare
Pages, or just opened from a local web server) with no rewrite rules.

## Project layout

```
src/
  app/          App shell, routing, layout
  features/     kana/, kanji/, grammar/, settings/
  components/   Shared UI components
  data/         Learning content as JSON (kana/, kanji/, grammar/)
  i18n/         UI translations (en.json, vi.json)
  lib/          Storage, quiz and progress logic
  styles/       Design tokens and global CSS
  types/        TypeScript types for content and saved progress
docs/features/  Design documents, one per feature
```

## Adding or editing content

All content is in `src/data/`: one file per Minna no Nihongo lesson for kanji
(`lesson-01.json` … `lesson-50.json`) and one file per JLPT level for grammar
(`n5.json` … `n1.json`; run `node scripts/grammar-summary.mjs` after adding or removing
a grammar point).

- Every meaning or explanation needs **both** `en` and `vi`.
- Keep each item's `id` unchanged once created — saved progress refers to it.
- Run `pnpm test` afterwards: data-validation tests catch missing translations,
  duplicate IDs and malformed entries.

Minna no Nihongo is copyrighted by 3A Corporation. This app follows its **syllabus**
(which kanji and grammar appear in which lesson) but uses original example sentences
and explanations — do not copy text from the books.

## Contributing with AI agents

Agent instructions are in [`AGENTS.md`](AGENTS.md) (`CLAUDE.md` includes it). New
features and data-shape changes go through the `feature-spec` skill in
`.claude/skills/feature-spec/`, which produces a design document for approval before
any code is written.

## Credits and licences

- Stroke order data (`src/data/strokes/`) is generated from
  [KanjiVG](https://kanjivg.tagaini.net/) © Ulrich Apel, licensed
  [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The generated files
  keep that licence. To regenerate them, download the KanjiVG SVGs for the characters
  you need and run `node scripts/build-strokes.mjs <kana|kanji> <svg-folder>`.
- Kanji readings, stroke counts and some English meanings are based on
  [KANJIDIC2](https://www.edrdg.org/wiki/index.php/KANJIDIC_Project) © the Electronic
  Dictionary Research and Development Group, licensed
  [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). To fill empty fields in
  new kanji entries, run `node scripts/fill-kanji.mjs <kanjidic2.xml>`.
- Kanji stroke files are in `public/strokes/`, generated from KanjiVG as above.
- Lesson order follows Minna no Nihongo (3A Corporation). Personal project, not
  affiliated with 3A Corporation.
