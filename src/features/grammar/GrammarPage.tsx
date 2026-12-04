import { useT } from "../../i18n/useT";

export function GrammarPage() {
  const { t } = useT();
  return (
    <>
      <h1>{t("nav.grammar")}</h1>
      <p>{t("common.comingSoon")}</p>
    </>
  );
}
