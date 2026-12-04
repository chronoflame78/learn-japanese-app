import { Link } from "react-router";
import { useT } from "../i18n/useT";

export function NotFoundPage() {
  const { t } = useT();
  return (
    <>
      <h1>{t("notFound.heading")}</h1>
      <Link to="/">{t("notFound.back")}</Link>
    </>
  );
}
