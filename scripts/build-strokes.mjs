// Builds stroke-order data from KanjiVG SVG files.
//
// Usage:
//   node scripts/build-strokes.mjs kana  <kanjivg-svg-folder>   → src/data/strokes/kana.json (bundled)
//   node scripts/build-strokes.mjs kanji <kanjivg-svg-folder>   → public/strokes/<hex>.json (one per kanji, fetched on demand)
//
// The folder must contain KanjiVG files named by 5-digit hex code point
// (e.g. 03042.svg for あ, 065e5.svg for 日), from https://github.com/KanjiVG/kanjivg (kanji/ folder).
// Stroke data © Ulrich Apel, KanjiVG project — CC BY-SA 3.0.
// The generated files are under the same licence.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [mode, svgDir] = process.argv.slice(2);
if (!["kana", "kanji"].includes(mode) || !svgDir) {
  console.error("Usage: node scripts/build-strokes.mjs <kana|kanji> <kanjivg-svg-folder>");
  process.exit(1);
}

const PATH_DATA = /^[MmCcSsLlZzHhVvQqTtAa0-9.,\s-]+$/;
const round = (n) => Math.round(n * 10) / 10;
const hexOf = (ch) => ch.codePointAt(0).toString(16).padStart(5, "0");

function parse(ch) {
  const hex = hexOf(ch);
  const svg = readFileSync(join(svgDir, `${hex}.svg`), "utf8");
  const strokes = [...svg.matchAll(/<path id="kvg:[0-9a-f]+-s(\d+)"[^>]*\sd="([^"]+)"/g)]
    .map((m) => ({ n: Number(m[1]), d: m[2].trim() }))
    .sort((a, b) => a.n - b.n)
    .map((s) => s.d);
  const labels = [...svg.matchAll(/<text transform="matrix\(1 0 0 1 ([\d.-]+) ([\d.-]+)\)">(\d+)<\/text>/g)]
    .sort((a, b) => Number(a[3]) - Number(b[3]))
    .map((m) => [round(Number(m[1])), round(Number(m[2]))]);
  if (strokes.length === 0) throw new Error(`${ch} (${hex}): no strokes found`);
  if (labels.length !== strokes.length) throw new Error(`${ch} (${hex}): ${strokes.length} strokes but ${labels.length} labels`);
  for (const d of strokes) if (!PATH_DATA.test(d)) throw new Error(`${ch} (${hex}): unexpected path data`);
  return { strokes, labels };
}

function charsFrom(files, field) {
  const chars = new Set();
  for (const file of files) for (const item of JSON.parse(readFileSync(file, "utf8"))) for (const ch of item[field]) chars.add(ch);
  return [...chars].sort();
}

if (mode === "kana") {
  const chars = charsFrom(["src/data/kana/hiragana.json", "src/data/kana/katakana.json"], "kana");
  const result = Object.fromEntries(chars.map((ch) => [ch, parse(ch)]));
  writeFileSync("src/data/strokes/kana.json", JSON.stringify(result) + "\n");
  console.log(`Wrote ${chars.length} characters to src/data/strokes/kana.json`);
} else {
  const dir = "src/data/kanji";
  const files = readdirSync(dir).filter((f) => /^lesson-\d\d\.json$/.test(f)).map((f) => join(dir, f));
  const chars = charsFrom(files, "kanji");
  mkdirSync("public/strokes", { recursive: true });
  for (const ch of chars) writeFileSync(`public/strokes/${hexOf(ch)}.json`, JSON.stringify(parse(ch)) + "\n");
  console.log(`Wrote ${chars.length} files to public/strokes/`);
}
