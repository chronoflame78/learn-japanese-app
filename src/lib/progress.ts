import type { ItemProgress, ProgressMap } from "../types/progress";
import type { Rng } from "./shuffle";

export const KNOWN_STREAK = 3;

export type ItemStatus = "unseen" | "learning" | "known";

export function recordAnswer(
  previous: ItemProgress | undefined,
  correct: boolean,
  now: number,
): ItemProgress {
  const p = previous ?? { correct: 0, wrong: 0, streak: 0, lastSeen: 0 };
  return correct
    ? { correct: p.correct + 1, wrong: p.wrong, streak: p.streak + 1, lastSeen: now }
    : { correct: p.correct, wrong: p.wrong + 1, streak: 0, lastSeen: now };
}

export function isKnown(p: ItemProgress | undefined): boolean {
  return (p?.streak ?? 0) >= KNOWN_STREAK;
}

export function itemStatus(p: ItemProgress | undefined): ItemStatus {
  if (!p || p.correct + p.wrong === 0) return "unseen";
  return isKnown(p) ? "known" : "learning";
}

/** Weak items weigh more: wrong − streak, at least 1. */
export function itemWeight(p: ItemProgress | undefined): number {
  return Math.max(1, (p?.wrong ?? 0) - (p?.streak ?? 0));
}

/** Weighted sample of `count` distinct items. */
export function pickWeighted<T extends { id: string }>(
  items: readonly T[],
  progress: ProgressMap,
  count: number,
  rng: Rng,
): T[] {
  const pool = [...items];
  const picked: T[] = [];
  while (picked.length < count && pool.length > 0) {
    const weights = pool.map((item) => itemWeight(progress[item.id]));
    let r = rng() * weights.reduce((sum, w) => sum + w, 0);
    let index = 0;
    for (; index < pool.length - 1; index++) {
      r -= weights[index] ?? 0;
      if (r < 0) break;
    }
    picked.push(...pool.splice(index, 1));
  }
  return picked;
}

export function countKnown(ids: readonly string[], progress: ProgressMap): number {
  return ids.filter((id) => isKnown(progress[id])).length;
}
