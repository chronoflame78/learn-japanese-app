// Writes src/data/grammar/summary.json: the point IDs of each JLPT level, in data order.
// Run after editing any src/data/grammar/n*.json file:  node scripts/grammar-summary.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "data", "grammar");
const summary = {};
for (const level of ["n5", "n4", "n3", "n2", "n1"]) {
  const points = JSON.parse(readFileSync(join(dir, `${level}.json`), "utf8"));
  summary[level] = points.map((p) => p.id);
}
writeFileSync(join(dir, "summary.json"), JSON.stringify(summary, null, 2) + "\n");
console.log(Object.entries(summary).map(([level, ids]) => `${level}: ${ids.length}`).join(", "));
