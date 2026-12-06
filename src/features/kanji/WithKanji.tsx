import type { ReactNode } from "react";
import { Button } from "../../components/Button";
import { useT } from "../../i18n/useT";
import type { KanjiIndex } from "../../lib/kanji";
import { useKanjiData } from "./useKanjiData";

/** Renders `children` once the kanji data has loaded; shows loading and error states. */
export function WithKanji({ children }: { children: (index: KanjiIndex) => ReactNode }) {
  const { t } = useT();
  const data = useKanjiData();
  if (data.status === "loading") return <p>{t("common.loading")}</p>;
  if (data.status === "error") {
    return (
      <div role="alert">
        <p>{t("kanji.loadError")}</p>
        <Button onClick={data.retry}>{t("common.retry")}</Button>
      </div>
    );
  }
  return <>{children(data.index)}</>;
}
