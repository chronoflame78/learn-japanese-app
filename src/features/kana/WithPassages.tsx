import type { ReactNode } from "react";
import { Button } from "../../components/Button";
import { useT } from "../../i18n/useT";
import type { ReadingPassage } from "../../types/reading";
import { useReadingData } from "./useReadingData";

/** Renders `children` once the passages have loaded; shows loading and error states. */
export function WithPassages({ children }: { children: (passages: ReadingPassage[]) => ReactNode }) {
  const { t } = useT();
  const data = useReadingData();
  if (data.status === "loading") return <p>{t("common.loading")}</p>;
  if (data.status === "error") {
    return (
      <div role="alert">
        <p>{t("reading.loadError")}</p>
        <Button onClick={data.retry}>{t("common.retry")}</Button>
      </div>
    );
  }
  return <>{children(data.passages)}</>;
}
