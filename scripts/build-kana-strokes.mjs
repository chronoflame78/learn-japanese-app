// Builds src/data/strokes/kana.json from KanjiVG SVG files.
//
// Usage: node scripts/build-kana-strokes.mjs <folder-with-kanjivg-svgs>
//
// The folder must contain KanjiVG files named by 5-digit hex code point
// (e.g. 03042.svg for あ), from https://github.com/KanjiVG/kanjivg (kanji/ folder).
// Stroke data © Ulrich Apel, KanjiVG project — CC BY-SA 3.0.
// The generated file is under the same licence.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const svgDir = process.argv[2];
if (!svgDir) {
  console.error("Usage: node scripts/build-kana-strokes.mjs <kanjivg-svg-folder>");
  process.exit(1);
}

const dataFiles = ["src/data/kana/hiragana.json", "src/data/kana/katakana.json"];
const chars = new Set();
for (const file of dataFiles) {
  for (const item of JSON.parse(readFileSync(file, "utf8"))) {
    for (const ch of item.kana) chars.add(ch);
  }
}

const PATH_DATA = /^[MmCcSsLlZzHhVvQqTtAa0-9.,\s-]+$/;
const round = (n) => Math.round(n * 10) / 10;

const result = {};
for (const ch of [...chars].sort()) {
  const hex = ch.codePointAt(0).toString(16).padStart(5, "0");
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

  result[ch] = { strokes, labels };
}

const out = "src/data/strokes/kana.json";
writeFileSync(out, JSON.stringify(result) + "\n");
console.log(`Wrote ${Object.keys(result).length} characters to ${out}`);
