import type { ReactNode } from "react";
import styles from "./ChoiceButton.module.css";

export type ChoiceState = "idle" | "correct" | "wrong" | "dimmed";

interface ChoiceButtonProps {
  children: ReactNode;
  /** Keyboard shortcut shown in the corner (1–4). */
  shortcut?: string;
  state: ChoiceState;
  disabled: boolean;
  lang?: string;
  onClick: () => void;
}

export function ChoiceButton({ children, shortcut, state, disabled, lang, onClick }: ChoiceButtonProps) {
  const className = [styles.choice, state === "correct" && styles.correct, state === "wrong" && styles.wrong]
    .filter(Boolean)
    .join(" ");
  return (
    <button type="button" className={className} disabled={disabled} onClick={onClick}>
      {shortcut && (
        <span className={styles.key} aria-hidden="true">
          {shortcut}
        </span>
      )}
      <span lang={lang}>{children}</span>
      {state === "correct" && (
        <span className={styles.mark} aria-hidden="true">
          ✓
        </span>
      )}
      {state === "wrong" && (
        <span className={styles.mark} aria-hidden="true">
          ✗
        </span>
      )}
    </button>
  );
}
