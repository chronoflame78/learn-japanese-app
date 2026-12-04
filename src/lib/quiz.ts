import type { Kana } from "../types/kana";
import type { ProgressMap } from "../types/progress";
import { acceptedAnswers } from "./kana";
import { pickWeighted } from "./progress";
import { shuffle, type Rng } from "./shuffle";

export const QUIZ_MODES = ["choice-romaji", "choice-kana", "typing"] as const;
export type QuizMode = (typeof QUIZ_MODES)[number];

export const QUIZ_LENGTH = 20;
export const CHOICE_COUNT = 4;

export interface QuizQuestion {
  item: Kana;
  /** Answer options including `item`, for the choice modes. Empty for typing. */
  choices: Kana[];
}

export function parseQuizMode(value: string | null): QuizMode {
  return (QUIZ_MODES as readonly string[]).includes(value ?? "") ? (value as QuizMode) : "choice-romaji";
}

/**
 * Distractors come from `candidates` (normally the whole script, so a one-row selection
 * still gets options), preferring the same group. Items that would look like the same
 * answer (same romaji or same kana) are excluded.
 */
export function makeChoices(item: Kana, candidates: readonly Kana[], rng: Rng): Kana[] {
  const usable = candidates.filter((c) => c.romaji !== item.romaji && c.kana !== item.kana);
  const unique = (list: Kana[]) => {
    const seen = new Set<string>();
    return list.filter((c) => !seen.has(c.romaji) && seen.add(c.romaji));
  };
  const sameGroup = unique(shuffle(usable.filter((c) => c.group === item.group), rng));
  const others = unique(shuffle(usable.filter((c) => c.group !== item.group), rng));
  const distractors = unique([...sameGroup, ...others]).slice(0, CHOICE_COUNT - 1);
  return shuffle([item, ...distractors], rng);
}

export function buildQuestions(
  pool: readonly Kana[],
  candidates: readonly Kana[],
  mode: QuizMode,
  progress: ProgressMap,
  rng: Rng,
  length = QUIZ_LENGTH,
): QuizQuestion[] {
  const items = pool.length <= length ? shuffle(pool, rng) : pickWeighted(pool, progress, length, rng);
  return items.map((item) => ({
    item,
    choices: mode === "typing" ? [] : makeChoices(item, candidates, rng),
  }));
}

export function normalizeAnswer(input: string): string {
  return input.trim().toLowerCase().replace(/\s+/g, "");
}

export function checkTypedAnswer(item: Kana, input: string): boolean {
  const answer = normalizeAnswer(input);
  return answer !== "" && acceptedAnswers(item).includes(answer);
}
