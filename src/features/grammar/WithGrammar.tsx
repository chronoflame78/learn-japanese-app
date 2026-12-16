import type { ReactNode } from "react";
import { Button } from "../../components/Button";
import { useT } from "../../i18n/useT";
import type { GrammarLevels } from "../../lib/grammar";
import type { JlptLevel } from "../../types/grammar";
import { useGrammarData } from "./useGrammarData";

/** Renders `children` once the given levels have loaded; shows loading and error states. */
export function WithGrammar({
  levels,
  children,
}: {
  levels: readonly JlptLevel[];
  children: (loaded: GrammarLevels) => ReactNode;
}) {
  const { t } = useT();
  const data = useGrammarData(levels);
  if (data.status === "loading") return <p>{t("common.loading")}</p>;
  if (data.status === "error") {
    return (
      <div role="alert">
        <p>{t("grammar.loadError")}</p>
        <Button onClick={data.retry}>{t("common.retry")}</Button>
      </div>
    );
  }
  return <>{children(data.levels)}</>;
}
