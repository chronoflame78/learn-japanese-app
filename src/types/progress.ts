/** Learning record for one item (kana, kanji, grammar point), keyed by its ID. */
export interface ItemProgress {
  correct: number;
  wrong: number;
  /** Consecutive correct answers; reset to 0 by a wrong answer. */
  streak: number;
  /** Epoch milliseconds of the last answer. */
  lastSeen: number;
}

export type ProgressMap = Record<string, ItemProgress>;
