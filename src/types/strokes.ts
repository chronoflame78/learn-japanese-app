/** Stroke data for one character, from KanjiVG (CC BY-SA 3.0). 109×109 coordinate space. */
export interface CharacterStrokes {
  /** SVG path `d` strings in writing order. */
  strokes: string[];
  /** Stroke-number label positions, one per stroke. */
  labels: [number, number][];
}

export type StrokeData = Record<string, CharacterStrokes>;
