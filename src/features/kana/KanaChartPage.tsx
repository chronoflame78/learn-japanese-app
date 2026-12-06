import { useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { NotFoundPage } from "../../app/NotFoundPage";
import { ButtonLink } from "../../components/Button";
import { useT } from "../../i18n/useT";
import { chartSections, isKanaScript } from "../../lib/kana";
import { QUIZ_MODES, type QuizMode } from "../../lib/quiz";
import { useAppState } from "../../lib/storage";
import type { Kana, KanaRowKey, KanaScript } from "../../types/kana";
import shared from "../../styles/page.module.css";
import { KanaChart } from "./KanaChart";
import styles from "./KanaChartPage.module.css";
import practice from "../../styles/practice.module.css";
import { KanaDetailDialog } from "./KanaDetailDialog";
import { useKanaActions } from "./useKanaActions";

const MODE_LABEL = {
  "choice-romaji": "kana.mode.choiceRomaji",
  "choice-kana": "kana.mode.choiceKana",
  typing: "kana.mode.typing",
} as const;

export function KanaChartPage() {
  const { script } = useParams();
  if (!isKanaScript(script)) return <NotFoundPage />;
  return <Chart script={script} />;
}

function Chart({ script }: { script: KanaScript }) {
  const { t } = useT();
  const { progress, kana } = useAppState();
  const { setSelection } = useKanaActions();
  const [showRomaji, setShowRomaji] = useState(true);
  const [mode, setMode] = useState<QuizMode>("choice-romaji");
  const [openItem, setOpenItem] = useState<Kana | null>(null);

  const sections = useMemo(() => chartSections(script), [script]);
  const selection = useMemo(() => new Set<string>(kana.selection[script]), [kana.selection, script]);
  const selectedCount = sections
    .flatMap((s) => s.rows)
    .filter((r) => selection.has(r.key))
    .reduce((sum, r) => sum + r.items.length, 0);

  const toggleRows = (keys: KanaRowKey[], selected: boolean) => {
    const next = new Set(selection);
    for (const key of keys) {
      if (selected) next.add(key);
      else next.delete(key);
    }
    // Keep chart order so the stored list is stable.
    const ordered = sections.flatMap((s) => s.rows.map((r) => r.key)).filter((k) => next.has(k));
    setSelection(script, ordered);
  };

  const nothingSelected = selectedCount === 0;

  return (
    <>
      <p className={shared.topLinks}>
        <Link to="/kana">← {t("nav.kana")}</Link>
      </p>
      <div className={styles.toolbar}>
        <h1>{t(`kana.${script}`)}</h1>
        <label className={styles.toggle}>
          <input type="checkbox" checked={showRomaji} onChange={(e) => setShowRomaji(e.target.checked)} />
          {t("kana.showRomaji")}
        </label>
      </div>
      <p className={styles.legend}>{t("kana.legend")}</p>

      {sections.map((section) => (
        <KanaChart
          key={section.group}
          section={section}
          selection={selection}
          progress={progress}
          showRomaji={showRomaji}
          onToggleRows={toggleRows}
          onOpen={setOpenItem}
        />
      ))}

      <aside className={styles.notes}>
        <h2>{t("kana.notesHeading")}</h2>
        <ul>
          <li>{t("kana.smallTsuNote")}</li>
          <li>{t("kana.longVowelNote")}</li>
        </ul>
      </aside>

      <div className={practice.startBar}>
        <span className={practice.count} aria-live="polite">
          {nothingSelected ? t("kana.selectAtLeastOne") : t("practice.selectedCount", { count: selectedCount })}
        </span>
        <ButtonLink to={`/kana/${script}/flashcards`} disabled={nothingSelected}>
          {t("practice.flashcards")}
        </ButtonLink>
        <label className="visually-hidden" htmlFor="quiz-mode">
          {t("practice.quizMode")}
        </label>
        <select
          id="quiz-mode"
          className={practice.select}
          value={mode}
          onChange={(e) => setMode(e.target.value as QuizMode)}
        >
          {QUIZ_MODES.map((m) => (
            <option key={m} value={m}>
              {t(MODE_LABEL[m])}
            </option>
          ))}
        </select>
        <ButtonLink to={`/kana/${script}/quiz?mode=${mode}`} variant="primary" disabled={nothingSelected}>
          {t("practice.startQuiz")}
        </ButtonLink>
      </div>

      <KanaDetailDialog item={openItem} onClose={() => setOpenItem(null)} />
    </>
  );
}

