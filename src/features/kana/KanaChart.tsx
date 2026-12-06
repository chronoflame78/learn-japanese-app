import { useEffect, useRef } from "react";
import { useT } from "../../i18n/useT";
import type { KanaSection } from "../../lib/kana";
import { itemStatus } from "../../lib/progress";
import type { Kana, KanaRowKey } from "../../types/kana";
import type { ProgressMap } from "../../types/progress";
import styles from "./KanaChart.module.css";

const VOWELS = ["a", "i", "u", "e", "o"];
const YOON_COLUMNS = [0, 2, 4];
const YOON_LABELS = ["ya", "yu", "yo"];

interface KanaChartProps {
  section: KanaSection;
  selection: ReadonlySet<string>;
  progress: ProgressMap;
  showRomaji: boolean;
  onToggleRows: (keys: KanaRowKey[], selected: boolean) => void;
  onOpen: (item: Kana) => void;
}

export function KanaChart({ section, selection, progress, showRomaji, onToggleRows, onOpen }: KanaChartProps) {
  const { t } = useT();
  const columns = section.group === "yoon" ? YOON_COLUMNS : [0, 1, 2, 3, 4];
  const labels = section.group === "yoon" ? YOON_LABELS : VOWELS;
  const rowKeys = section.rows.map((r) => r.key);
  const selectedCount = rowKeys.filter((k) => selection.has(k)).length;
  const allSelected = selectedCount === rowKeys.length;
  const headingId = `kana-section-${section.group}`;

  const selectAllRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (selectAllRef.current) selectAllRef.current.indeterminate = selectedCount > 0 && !allSelected;
  }, [selectedCount, allSelected]);

  return (
    <section className={styles.section} aria-labelledby={headingId}>
      <div className={styles.sectionHeader}>
        <h2 id={headingId}>{t(`kana.group.${section.group}`)}</h2>
        <label className={styles.check}>
          <input
            ref={selectAllRef}
            type="checkbox"
            checked={allSelected}
            onChange={() => onToggleRows(rowKeys, !allSelected)}
          />
          {t("kana.selectAll")}
        </label>
      </div>
      <table className={styles.table}>
        <caption className="visually-hidden">{t(`kana.group.${section.group}`)}</caption>
        <thead>
          <tr>
            <td className={styles.rowHead} />
            {labels.map((label) => (
              <th key={label} scope="col">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {section.rows.map((row) => {
            const selected = selection.has(row.key);
            const first = row.items[0];
            return (
              <tr key={row.key}>
                <th scope="row" className={styles.rowHead}>
                  <label className={styles.rowCheck}>
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => onToggleRows([row.key], !selected)}
                      aria-label={t("kana.selectRow", { row: first?.kana ?? row.row })}
                    />
                  </label>
                </th>
                {columns.map((col) => {
                  const item = row.cells[col];
                  if (!item) return <td key={col} />;
                  const status = itemStatus(progress[item.id]);
                  const cellClass = [
                    styles.cell,
                    !selected && styles.unselected,
                    item.kana.length > 1 && styles.long,
                  ]
                    .filter(Boolean)
                    .join(" ");
                  return (
                    <td key={col}>
                      <button type="button" className={cellClass} onClick={() => onOpen(item)}>
                        <span className={styles.kana} lang="ja">
                          {item.kana}
                        </span>
                        <span className={showRomaji ? styles.romaji : "visually-hidden"}>{item.romaji}</span>
                        {status !== "unseen" && (
                          <span className={`${styles.dot} ${styles[status]}`} aria-hidden="true" />
                        )}
                        <span className="visually-hidden">, {t(`practice.status.${status}`)}</span>
                      </button>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
