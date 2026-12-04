import { Link, NavLink, Outlet } from "react-router";
import { useT } from "../i18n/useT";
import type { MessageKey } from "../i18n/messages";
import styles from "./Layout.module.css";

const NAV_ITEMS: { to: string; label: MessageKey; icon: string; end?: boolean }[] = [
  { to: "/", label: "nav.home", icon: "⌂", end: true },
  { to: "/kana", label: "nav.kana", icon: "あ" },
  { to: "/kanji", label: "nav.kanji", icon: "字" },
  { to: "/grammar", label: "nav.grammar", icon: "文" },
  { to: "/settings", label: "nav.settings", icon: "⚙" },
];

export function Layout() {
  const { t } = useT();

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <Link to="/" className={styles.brand}>
          <span className={styles.brandMark} lang="ja" aria-hidden="true">
            日
          </span>
          {t("app.title")}
        </Link>
        <nav className={styles.nav} aria-label={t("nav.main")}>
          <ul className={styles.navList}>
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} end={item.end} className={styles.navLink}>
                  <span className={styles.navIcon} aria-hidden="true">
                    {item.icon}
                  </span>
                  {t(item.label)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
