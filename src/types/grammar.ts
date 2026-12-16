import type { LocalizedText } from "./i18n";

/** In study order, beginner first. */
export const JLPT_LEVELS = ["n5", "n4", "n3", "n2", "n1"] as const;
export type JlptLevel = (typeof JLPT_LEVELS)[number];

/** Levels whose points may carry a Minna no Nihongo lesson. */
export const MNN_LEVELS: readonly JlptLevel[] = ["n5", "n4"];

export function isJlptLevel(value: unknown): value is JlptLevel {
  return typeof value === "string" && (JLPT_LEVELS as readonly string[]).includes(value);
}

export interface GrammarExample {
  /** Japanese with furigana markup: "{雨|あめ}が{降|ふ}っても、{行|い}きます。" */
  ja: string;
  meaning: LocalizedText;
}

export interface GrammarQuestion {
  /** Sentence with exactly one "＿＿" blank; furigana markup allowed. */
  ja: string;
  /** The form that fills the blank: "でも". */
  answer: string;
  /** Exactly 3 wrong forms, each different from `answer`. */
  distractors: string[];
  /** Translation of the completed sentence. */
  meaning: LocalizedText;
}

export interface GrammarPoint {
  /** "grammar-te-mo" — stable; saved progress uses it. Does not contain the level. */
  id: string;
  level: JlptLevel;
  /** Minna no Nihongo lesson (1–50) where it is taught; N5/N4 only. */
  mnnLesson?: number;
  /** The pattern as learners look it up: "〜ても". Japanese, plain. */
  pattern: string;
  /** Short gloss. */
  meaning: LocalizedText;
  /** How it attaches: "Verb te-form + も". */
  connection: LocalizedText;
  explanation: {
    /** 2–4 sentences. */
    short: LocalizedText;
    /** Several paragraphs separated by a blank line. */
    long: LocalizedText;
  };
  /** IDs of related or easily confused points (any level). */
  related?: string[];
  examples: GrammarExample[];
  questions: GrammarQuestion[];
}

export type ExplanationLength = "short" | "long";

export interface GrammarSelection {
  levels: JlptLevel[];
  /** Minna lessons to limit N5/N4 to; empty = all. */
  lessons: number[];
}
