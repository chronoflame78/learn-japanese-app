import { Link } from "react-router";
import { useT } from "../i18n/useT";
import type { MessageKey } from "../i18n/messages";
import styles from "./HomePage.module.css";

const AREAS: { to: string; glyph: string; title: MessageKey; description: MessageKey }[] = [
  { to: "/kana", glyph: "あア", title: "nav.kana", description: "home.kana.description" },
  { to: "/kanji", glyph: "漢字", title: "nav.kanji", description: "home.kanji.description" },
  { to: "/grammar", glyph: "文法", title: "nav.grammar", description: "home.grammar.description" },
];

export function HomePage() {
  const { t } = useT();

  return (
    <>
      <h1>{t("home.heading")}</h1>
      <p className={styles.intro}>{t("home.intro")}</p>
      <ul className={styles.cards}>
        {AREAS.map((area) => (
          <li key={area.to}>
            <Link to={area.to} className={styles.card}>
              <span className={styles.glyph} lang="ja" aria-hidden="true">
                {area.glyph}
              </span>
              <span className={styles.title}>{t(area.title)}</span>
              <span className={styles.description}>{t(area.description)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
