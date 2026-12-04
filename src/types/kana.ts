export const KANA_SCRIPTS = ["hiragana", "katakana"] as const;
export type KanaScript = (typeof KANA_SCRIPTS)[number];

export const KANA_GROUPS = ["basic", "dakuten", "yoon", "extended"] as const;
/** `extended` exists only in katakana. */
export type KanaGroup = (typeof KANA_GROUPS)[number];

export interface Kana {
  /** Stable ID, e.g. "hira-shi", "kata-ext-ti". Never rename: saved progress uses it. */
  id: string;
  /** The character(s): "し", "きゃ". */
  kana: string;
  /** Hepburn romaji shown to the learner. */
  romaji: string;
  /** Other romanisations accepted when typing. */
  altRomaji?: string[];
  group: KanaGroup;
  /** Chart row key: "a", "k", "ky", "nn"… */
  row: string;
  /** 0–4 = a/i/u/e/o column. Yōon use 0, 2, 4 (ya/yu/yo). */
  col: number;
}

/** A practisable row: `${group}:${row}`, e.g. "basic:k". */
export type KanaRowKey = `${KanaGroup}:${string}`;
