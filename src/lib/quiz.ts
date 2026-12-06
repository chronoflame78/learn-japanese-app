import type { Kana } from "../types/kana";
import type { ProgressMap } from "../types/progress";
import { acceptedAnswers } from "./kana";
import { pickWeighted } from "./progress";
import { shuffle, type Rng } from "./shuffle";

export const QUIZ_LENGTH = 20;
export const CHOICE_COUNT = 4;

export interface QuizQuestion<T> {
  item: T;
  /** Answer options including `item`, for multiple-choice questions. Empty for typing. */
  choices: T[];
}

export interface ChoiceOptions<T> {
  /**
   * Values that must differ between all options, so no two options look like the same
   * answer (e.g. romaji and kana for kana; meaning and character for kanji).
   */
  distinct: ((item: T) => string)[];
  /** Distractors with the same group key are preferred (similar items make better options). */
  group: (item: T) => string;
}

/**
 * Picks the answer plus up to CHOICE_COUNT − 1 distractors from `candidates`
 * (normally every item of the area, so a tiny selection still gets options).
 */
export function makeChoices<T extends { id: string }>(
  item: T,
  candidates: readonly T[],
  rng: Rng,
  options: ChoiceOptions<T>,
): T[] {
  const picked: T[] = [item];
  const taken = options.distinct.map((key) => new Set([key(item)]));
  const fits = (c: T) => options.distinct.every((key, i) => !taken[i]?.has(key(c)));
  const take = (c: T) => {
    picked.push(c);
    options.distinct.forEach((key, i) => taken[i]?.add(key(c)));
  };
  const others = candidates.filter((c) => c.id !== item.id);
  const group = options.group(item);
  for (const pool of [others.filter((c) => options.group(c) === group), others.filter((c) => options.group(c) !== group)]) {
    for (const c of shuffle(pool, rng)) {
      if (picked.length >= CHOICE_COUNT) break;
      if (fits(c)) take(c);
    }
  }
  return shuffle(picked, rng);
}

/**
 * Builds a quiz: every pool item once if the pool is small, otherwise QUIZ_LENGTH items
 * weighted towards weak ones. `choices` = null builds questions without options (typing).
 */
export function buildQuestions<T extends { id: string }>(
  pool: readonly T[],
  candidates: readonly T[],
  progress: ProgressMap,
  rng: Rng,
  choices: ChoiceOptions<T> | null,
  length = QUIZ_LENGTH,
): QuizQuestion<T>[] {
  const items = pool.length <= length ? shuffle(pool, rng) : pickWeighted(pool, progress, length, rng);
  return items.map((item) => ({
    item,
    choices: choices ? makeChoices(item, candidates, rng, choices) : [],
  }));
}

// ---- Kana ----------------------------------------------------------------

export const QUIZ_MODES = ["choice-romaji", "choice-kana", "typing"] as const;
export type QuizMode = (typeof QUIZ_MODES)[number];

export const KANA_CHOICES: ChoiceOptions<Kana> = {
  distinct: [(k) => k.romaji, (k) => k.kana],
  group: (k) => k.group,
};

export function parseQuizMode(value: string | null): QuizMode {
  return (QUIZ_MODES as readonly string[]).includes(value ?? "") ? (value as QuizMode) : "choice-romaji";
}

export function normalizeAnswer(input: string): string {
  return input.trim().toLowerCase().replace(/\s+/g, "");
}

export function checkTypedAnswer(item: Kana, input: string): boolean {
  const answer = normalizeAnswer(input);
  return answer !== "" && acceptedAnswers(item).includes(answer);
}
