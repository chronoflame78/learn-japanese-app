import { GRAMMAR_LOADERS } from "../data/grammar/index";
import type { Locale } from "../types/i18n";
import {
  JLPT_LEVELS,
  MNN_LEVELS,
  isJlptLevel,
  type GrammarPoint,
  type GrammarQuestion,
  type GrammarSelection,
  type JlptLevel,
} from "../types/grammar";
import type { ProgressMap } from "../types/progress";
import { pickWeighted } from "./progress";
import { buildQuestions, QUIZ_LENGTH, type ChoiceOptions, type QuizQuestion } from "./quiz";
import { shuffle, type Rng } from "./shuffle";

// ---- Loading ----------------------------------------------------------------

const pending = new Map<JlptLevel, Promise<GrammarPoint[]>>();
const loadedLevels = new Map<JlptLevel, GrammarPoint[]>();

/** Loads one level's points once, as its own chunk. A failed load can be retried. */
export function loadGrammarLevel(level: JlptLevel): Promise<GrammarPoint[]> {
  let promise = pending.get(level);
  if (!promise) {
    promise = GRAMMAR_LOADERS[level]().then((points) => {
      loadedLevels.set(level, points);
      return points;
    });
    pending.set(level, promise);
    promise.catch(() => pending.delete(level));
  }
  return promise;
}

export type GrammarLevels = Partial<Record<JlptLevel, GrammarPoint[]>>;

/** Loads several levels (in parallel) into one map. */
export async function loadGrammarLevels(levels: readonly JlptLevel[]): Promise<GrammarLevels> {
  const loaded = await Promise.all(levels.map((level) => loadGrammarLevel(level)));
  return Object.fromEntries(levels.map((level, i) => [level, loaded[i] ?? []]));
}

/** The levels if all are already loaded (lets screens render without a loading flash). */
export function cachedGrammarLevels(levels: readonly JlptLevel[]): GrammarLevels | null {
  const result: GrammarLevels = {};
  for (const level of levels) {
    const points = loadedLevels.get(level);
    if (!points) return null;
    result[level] = points;
  }
  return result;
}

// ---- Grouping and selection -------------------------------------------------

export interface LessonGroup {
  /** Minna no Nihongo lesson, or null for points not taught in the textbook. */
  lesson: number | null;
  points: GrammarPoint[];
}

/** N5/N4: points under their Minna lesson, in lesson order, then the rest. */
export function groupByLesson(points: readonly GrammarPoint[]): LessonGroup[] {
  const byLesson = new Map<number, GrammarPoint[]>();
  const other: GrammarPoint[] = [];
  for (const p of points) {
    if (p.mnnLesson === undefined) other.push(p);
    else byLesson.set(p.mnnLesson, [...(byLesson.get(p.mnnLesson) ?? []), p]);
  }
  const groups: LessonGroup[] = [...byLesson.entries()]
    .sort(([a], [b]) => a - b)
    .map(([lesson, items]) => ({ lesson, points: items }));
  if (other.length > 0) groups.push({ lesson: null, points: other });
  return groups;
}

/** Points in display order: by lesson for N5/N4, data order otherwise. */
export function orderedPoints(level: JlptLevel, points: readonly GrammarPoint[]): GrammarPoint[] {
  return MNN_LEVELS.includes(level) ? groupByLesson(points).flatMap((g) => g.points) : [...points];
}

export function lessonsOf(points: readonly GrammarPoint[]): number[] {
  return [...new Set(points.flatMap((p) => (p.mnnLesson === undefined ? [] : [p.mnnLesson])))].sort((a, b) => a - b);
}

/**
 * The points a selection covers. `lessons` (when not empty) limits N5/N4 to those
 * Minna lessons; N3–N1 are always taken whole. Falls back to all of N5 when the
 * selection covers nothing.
 */
export function itemsForGrammarSelection(
  levels: GrammarLevels,
  selection: GrammarSelection,
): { items: GrammarPoint[]; usedFallback: boolean } {
  const lessons = new Set(selection.lessons);
  const items = selection.levels.flatMap((level) => {
    const points = levels[level] ?? [];
    if (lessons.size === 0 || !MNN_LEVELS.includes(level)) return points;
    return points.filter((p) => p.mnnLesson !== undefined && lessons.has(p.mnnLesson));
  });
  if (items.length > 0) return { items, usedFallback: false };
  return { items: levels.n5 ?? [], usedFallback: true };
}

// ---- Quiz -------------------------------------------------------------------

export const GRAMMAR_QUIZ_MODES = ["blank", "meaning"] as const;
export type GrammarQuizMode = (typeof GRAMMAR_QUIZ_MODES)[number];

export function parseGrammarQuizMode(value: string | null): GrammarQuizMode {
  return (GRAMMAR_QUIZ_MODES as readonly string[]).includes(value ?? "") ? (value as GrammarQuizMode) : "blank";
}

/** Options for "pattern → meaning": meanings and patterns must differ; same level preferred. */
export function grammarChoices(locale: Locale): ChoiceOptions<GrammarPoint> {
  return {
    distinct: [(p) => p.meaning[locale], (p) => p.pattern],
    group: (p) => p.level,
  };
}

export interface BlankQuestion {
  point: GrammarPoint;
  question: GrammarQuestion;
  /** The answer and the three distractors, shuffled. */
  options: string[];
}

/** Fill-in-the-blank questions: one hand-written question per picked point. */
export function buildBlankQuestions(
  pool: readonly GrammarPoint[],
  progress: ProgressMap,
  rng: Rng,
  length = QUIZ_LENGTH,
): BlankQuestion[] {
  const usable = pool.filter((p) => p.questions.length > 0);
  const points = usable.length <= length ? shuffle(usable, rng) : pickWeighted(usable, progress, length, rng);
  return points.flatMap((point) => {
    const question = point.questions[Math.floor(rng() * point.questions.length)];
    return question ? [{ point, question, options: shuffle([question.answer, ...question.distractors], rng) }] : [];
  });
}

export function buildMeaningQuestions(
  pool: readonly GrammarPoint[],
  candidates: readonly GrammarPoint[],
  progress: ProgressMap,
  rng: Rng,
  locale: Locale,
): QuizQuestion<GrammarPoint>[] {
  return buildQuestions(pool, candidates, progress, rng, grammarChoices(locale));
}

/** The question sentence with the blank filled in. */
export function fillBlank(question: GrammarQuestion): string {
  return question.ja.replace(BLANK, question.answer);
}

export const BLANK = "＿＿";

// ---- Routes -----------------------------------------------------------------

const ID_PREFIX = "grammar-";
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function grammarPath(p: GrammarPoint): string {
  return `/grammar/p/${p.id.slice(ID_PREFIX.length)}`;
}

/** URL slug → point ID; null when it cannot be one. */
export function idFromSlug(slug: string | undefined): string | null {
  return slug && SLUG.test(slug) ? ID_PREFIX + slug : null;
}

export function parseLevel(value: string | undefined): JlptLevel | null {
  return isJlptLevel(value) ? value : null;
}

/** The level a point ID belongs to, from the summary; null when unknown. */
export function levelOfId(summary: Record<JlptLevel, string[]>, id: string): JlptLevel | null {
  return JLPT_LEVELS.find((level) => summary[level].includes(id)) ?? null;
}
