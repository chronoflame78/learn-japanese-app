import { useEffect, useRef } from "react";
import { SpeakButton } from "../../components/SpeakButton";
import { StrokeOrder } from "../../components/StrokeOrder";
import { useT } from "../../i18n/useT";
import { loadKanaStrokes } from "../../lib/strokes";
import type { Kana } from "../../types/kana";
import styles from "./KanaDetailDialog.module.css";

/** Character detail: pronunciation and stroke order. Open when `item` is set. */
export function KanaDetailDialog({ item, onClose }: { item: Kana | null; onClose: () => void }) {
  const { t } = useT();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (item && !dialog.open) {
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
    } else if (!item && dialog.open) {
      if (typeof dialog.close === "function") dialog.close();
      else dialog.removeAttribute("open");
    }
  }, [item]);

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-label={item ? t("kana.details", { kana: item.kana }) : undefined}
    >
      {item && (
        <div className={styles.body}>
          <button type="button" className={styles.close} onClick={onClose} aria-label={t("common.close")}>
            ×
          </button>
          <div className={styles.header}>
            <span className={styles.kana} lang="ja">
              {item.kana}
            </span>
            <span className={styles.romaji}>{item.romaji}</span>
            <SpeakButton text={item.kana} />
          </div>
          <h2 className={styles.heading}>{t("practice.strokeOrder")}</h2>
          <StrokeOrder key={item.id} text={item.kana} load={loadKanaStrokes} />
        </div>
      )}
    </dialog>
  );
}
