import { useT } from "../../i18n/useT";
import { LOCALE_NAMES } from "../../i18n/messages";
import { LOCALES } from "../../types/i18n";
import styles from "./SettingsPage.module.css";

export function SettingsPage() {
  const { t, locale, setLocale } = useT();

  return (
    <>
      <h1>{t("settings.heading")}</h1>
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>{t("settings.language")}</legend>
        {LOCALES.map((option) => (
          <label key={option} className={styles.option} lang={option}>
            <input
              type="radio"
              name="locale"
              value={option}
              checked={locale === option}
              onChange={() => setLocale(option)}
            />
            {LOCALE_NAMES[option]}
          </label>
        ))}
      </fieldset>

      <section className={styles.credits} aria-labelledby="credits-heading">
        <h2 id="credits-heading">{t("settings.credits")}</h2>
        <p>
          {t("settings.strokeCredit", { source: "KanjiVG" }).split("KanjiVG")[0]}
          <a href="https://kanjivg.tagaini.net/" target="_blank" rel="noreferrer">
            KanjiVG
          </a>
          {t("settings.strokeCredit", { source: "KanjiVG" }).split("KanjiVG")[1]}
        </p>
        <p>
          {t("settings.dictCredit", { source: "KANJIDIC2" }).split("KANJIDIC2")[0]}
          <a href="https://www.edrdg.org/wiki/index.php/KANJIDIC_Project" target="_blank" rel="noreferrer">
            KANJIDIC2
          </a>
          {t("settings.dictCredit", { source: "KANJIDIC2" }).split("KANJIDIC2")[1]}
        </p>
        <p>{t("settings.syllabusCredit")}</p>
      </section>
    </>
  );
}
