import type { ReadingPassage } from "../../types/reading";
import data from "./passages.json";

/** All reading passages. Imported lazily via src/lib/reading.ts. */
export const PASSAGES = data as ReadingPassage[];
