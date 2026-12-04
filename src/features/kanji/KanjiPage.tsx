import { useT } from "../../i18n/useT";

export function KanjiPage() {
  const { t } = useT();
  return (
    <>
      <h1>{t("nav.kanji")}</h1>
      <p>{t("common.comingSoon")}</p>
    </>
  );
}
