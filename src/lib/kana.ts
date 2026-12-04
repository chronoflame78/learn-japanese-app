import hiraganaData from "../data/kana/hiragana.json";
import katakanaData from "../data/kana/katakana.json";
import { KANA_GROUPS, KANA_SCRIPTS, type Kana, type KanaGroup, type KanaRowKey, type KanaScript } from "../types/kana";

export const KANA: Record<KanaScript, Kana[]> = {
  hiragana: hiraganaData as Kana[],
  katakana: katakanaData as Kana[],
};

export function isKanaScript(value: string | undefined): value is KanaScript {
  return (KANA_SCRIPTS as readonly string[]).includes(value ?? "");
}

export function rowKey(item: Pick<Kana, "group" | "row">): KanaRowKey {
  return `${item.group}:${item.row}`;
}

export interface KanaRow {
  key: KanaRowKey;
  row: string;
  /** Index = column (0–4); undefined = empty cell. */
  cells: (Kana | undefined)[];
  items: Kana[];
}

export interface KanaSection {
  group: KanaGroup;
  rows: KanaRow[];
}

/** Chart sections in display order, rows in data order. */
export function chartSections(script: KanaScript): KanaSection[] {
  const sections: KanaSection[] = [];
  for (const group of KANA_GROUPS) {
    const rows = new Map<string, KanaRow>();
    for (const item of KANA[script]) {
      if (item.group !== group) continue;
      let row = rows.get(item.row);
      if (!row) {
        row = { key: rowKey(item), row: item.row, cells: [], items: [] };
        rows.set(item.row, row);
      }
      row.cells[item.col] = item;
      row.items.push(item);
    }
    if (rows.size > 0) sections.push({ group, rows: [...rows.values()] });
  }
  return sections;
}

export function defaultSelection(script: KanaScript): KanaRowKey[] {
  return [...new Set(KANA[script].filter((k) => k.group === "basic").map(rowKey))];
}

/** Items in the selected rows; falls back to the default selection if nothing valid is selected. */
export function itemsForSelection(
  script: KanaScript,
  selection: readonly string[],
): { items: Kana[]; usedFallback: boolean } {
  const selected = new Set(selection);
  const items = KANA[script].filter((k) => selected.has(rowKey(k)));
  if (items.length > 0) return { items, usedFallback: false };
  const fallback = new Set<string>(defaultSelection(script));
  return { items: KANA[script].filter((k) => fallback.has(rowKey(k))), usedFallback: true };
}

export function acceptedAnswers(item: Kana): string[] {
  return [item.romaji, ...(item.altRomaji ?? [])];
}

export function kanaIdPrefix(script: KanaScript): string {
  return script === "hiragana" ? "hira-" : "kata-";
}
