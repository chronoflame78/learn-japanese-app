# Grammar content — review checklist

All grammar content was drafted by Claude (2026-12-16) and is original: patterns and
level placement are syllabus facts, but every explanation, example and quiz question
was written for this app. Please check each level and tick the boxes. Fix entries
directly in `src/data/grammar/<level>.json` (or ask Claude to), then run `pnpm test`.

**What to check, per level**

1. **Level placement** — the JLPT has no official grammar list. Placement follows
   common practice in prep books; move a point if your materials disagree (move the
   whole entry to the other file, change `level`, run `node scripts/grammar-summary.mjs`).
2. **Minna lesson** (`mnnLesson`, N5/N4 only) — from memory, not checked against the
   books. Some points are taught in a different lesson; some extras (e.g. 〜けど,
   〜みたい, 〜らしい) have no lesson and are listed under "Other".
3. **Vietnamese** (`meaning.vi`, `connection.vi`, both explanations, example and question
   translations) — should read naturally.
4. **Quiz questions** — each blank must have exactly one correct option. Report any
   question where a distractor would also be acceptable.
5. **Furigana** — readings in `{漢字|よみ}` markup, especially for counters and
   irregular readings.

## Status

| Level | Points | Placement | Minna lesson | Vietnamese | Quiz questions | Furigana |
|---|---|---|---|---|---|---|
| N5 | 80 | ☐ | ☐ | ☐ | ☐ | ☐ |
| N4 | 80 | ☐ | ☐ | ☐ | ☐ | ☐ |
| N3 | 93 | ☐ | n/a | ☐ | ☐ | ☐ |
| N2 | 88 | ☐ | n/a | ☐ | ☐ | ☐ |
| N1 | 64 | ☐ | n/a | ☐ | ☐ | ☐ |
