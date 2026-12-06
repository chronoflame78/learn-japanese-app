import type { Kanji } from "../../types/kanji";

/** All kanji lesson files, keyed by path ("./lesson-01.json"). Imported lazily via src/lib/kanji.ts. */
export const KANJI_FILES = import.meta.glob<Kanji[]>("./lesson-*.json", { eager: true, import: "default" });
