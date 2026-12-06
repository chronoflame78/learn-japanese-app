import { useState } from "react";
import { useT } from "../i18n/useT";
import { useStrokes, type StrokeLoader } from "../lib/strokes";
import type { StrokeData } from "../types/strokes";
import { Button } from "./Button";
import styles from "./StrokeOrder.module.css";

function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Animated stroke order for one or more characters (e.g. "きゃ" draws き then ゃ).
 * `load` supplies the stroke data (kana: bundled file; kanji: one file per character).
 */
export function StrokeOrder({ text, load }: { text: string; load: StrokeLoader }) {
  const { t } = useT();
  const state = useStrokes(load, text);

  if (state.status === "loading") return <p>{t("practice.strokeLoading")}</p>;
  if (state.status === "error") return <p>{t("practice.strokeError")}</p>;
  return <StrokeAnimation text={text} data={state.data} />;
}

interface Stroke {
  char: number;
  d: string;
  label: [number, number] | undefined;
}

function StrokeAnimation({ text, data }: { text: string; data: StrokeData }) {
  const { t } = useT();
  const chars = [...text];
  const strokes: Stroke[] = chars.flatMap((ch, char) => {
    const entry = data[ch];
    return entry ? entry.strokes.map((d, i) => ({ char, d, label: entry.labels[i] })) : [];
  });
  const total = strokes.length;

  const reduced = prefersReducedMotion();
  // `drawn` strokes are complete; while `animating`, stroke number `drawn` is being drawn.
  const [drawn, setDrawn] = useState(reduced ? total : 0);
  const [animating, setAnimating] = useState(!reduced);
  const [run, setRun] = useState(0);

  if (total === 0) return <p>{t("practice.strokeError")}</p>;

  const play = () => {
    setDrawn(0);
    setAnimating(true);
    setRun((r) => r + 1);
  };
  const step = () => {
    setAnimating(false);
    setDrawn((d) => (d >= total ? 1 : d + 1));
  };
  const onStrokeDrawn = () => {
    const next = drawn + 1;
    setDrawn(next);
    if (next >= total) setAnimating(false);
  };

  const shown = Math.min(total, drawn + (animating ? 1 : 0));

  return (
    <div className={styles.wrapper}>
      <div className={styles.figures} aria-hidden="true">
        {chars.map((ch, charIndex) => (
          <svg key={`${ch}-${charIndex}`} className={styles.svg} viewBox="0 0 109 109" lang="ja">
            {strokes.map((s, i) =>
              s.char === charIndex ? <path key={`g${i}`} d={s.d} className={styles.ghost} /> : null,
            )}
            {strokes.map((s, i) => {
              if (s.char !== charIndex) return null;
              if (i < drawn) {
                const isLast = !animating && i === drawn - 1 && drawn < total;
                return <path key={`s${i}`} d={s.d} className={`${styles.stroke} ${isLast ? styles.current : ""}`} />;
              }
              if (animating && i === drawn) {
                return (
                  <path
                    key={`a${i}-${run}`}
                    d={s.d}
                    pathLength={1}
                    className={`${styles.stroke} ${styles.current} ${styles.animate}`}
                    onAnimationEnd={onStrokeDrawn}
                  />
                );
              }
              return null;
            })}
            {strokes.map((s, i) =>
              s.char === charIndex && i < shown && s.label ? (
                <text key={`l${i}`} x={s.label[0]} y={s.label[1]} className={styles.label}>
                  {i + 1}
                </text>
              ) : null,
            )}
          </svg>
        ))}
      </div>
      <div className={styles.controls}>
        <Button onClick={play}>{drawn === 0 && !animating ? t("practice.strokePlay") : t("practice.strokeReplay")}</Button>
        <span className={styles.status} aria-live="polite">
          {t("practice.strokeCount", { n: shown, total })}
        </span>
        <Button onClick={step}>{t("practice.strokeStep")}</Button>
      </div>
    </div>
  );
}
