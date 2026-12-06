// Fills EMPTY fields of the kanji data files from open dictionaries. Never overwrites
// a value that is already set, so hand edits are safe.
//
// Usage: node scripts/fill-kanji.mjs <kanjidic2.xml>
//
//   kanjidic2.xml  https://www.edrdg.org/kanjidic/kanjidic2.xml.gz (CC BY-SA 4.0, EDRDG)
//                  → onyomi, kunyomi, strokeCount, meaning.en (if empty)
//
// Hán Việt is written by hand: Unihan's kVietnamese field was tried and rejected (it
// lacks Japanese shinjitai forms and often gives Nôm rather than Hán Việt readings).
// Readings are trimmed to the first three non-affix readings; review them by hand.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [kanjidicPath] = process.argv.slice(2);
if (!kanjidicPath) {
  console.error("Usage: node scripts/fill-kanji.mjs <kanjidic2.xml>");
  process.exit(1);
}

const MAX_READINGS = 3;
const dataDir = "src/data/kanji";

function parseKanjidic(xml) {
  const result = new Map();
  for (const block of xml.matchAll(/<character>([\s\S]*?)<\/character>/g)) {
    const body = block[1];
    const literal = body.match(/<literal>(.+?)<\/literal>/)?.[1];
    if (!literal) continue;
    const readings = (type) =>
      [...body.matchAll(new RegExp(`<reading r_type="${type}">(.+?)</reading>`, "g"))]
        .map((m) => m[1])
        .filter((r) => !r.includes("-"))
        .slice(0, MAX_READINGS);
    result.set(literal, {
      onyomi: readings("ja_on"),
      kunyomi: readings("ja_kun"),
      strokeCount: Number(body.match(/<stroke_count>(\d+)<\/stroke_count>/)?.[1] ?? 0),
      meanings: [...body.matchAll(/<meaning>(.+?)<\/meaning>/g)].map((m) => m[1]),
    });
  }
  return result;
}

const kanjidic = parseKanjidic(readFileSync(kanjidicPath, "utf8"));
const missing = [];

for (const file of readdirSync(dataDir).filter((f) => /^lesson-\d\d\.json$/.test(f))) {
  const path = join(dataDir, file);
  const entries = JSON.parse(readFileSync(path, "utf8"));
  for (const entry of entries) {
    const dic = kanjidic.get(entry.kanji);
    if (dic) {
      if (entry.onyomi.length === 0) entry.onyomi = dic.onyomi;
      if (entry.kunyomi.length === 0) entry.kunyomi = dic.kunyomi;
      if (!entry.strokeCount) entry.strokeCount = dic.strokeCount;
      if (!entry.meaning.en) entry.meaning.en = dic.meanings.slice(0, 2).join("; ");
    } else {
      missing.push(`${entry.kanji}: not in KANJIDIC2`);
    }
    if (entry.hanViet.length === 0) missing.push(`${entry.kanji}: Hán Việt (write by hand)`);
  }
  writeFileSync(path, "[\n" + entries.map((e) => "  " + JSON.stringify(e)).join(",\n") + "\n]\n");
}

console.log(missing.length ? `Fill by hand:\n  ${missing.join("\n  ")}` : "All fields filled.");
