import { useTranslation } from "react-i18next";
import { normalizeLang, supportedLocales } from "@/lib/locale";

export const LanguageSwitcher = () => {
  const { i18n, t } = useTranslation();
  const current = normalizeLang(i18n.language);

  return (
    <select
      aria-label={t("nav.language")}
      className="whitespace-nowrap text-sm bg-card border border-border rounded-full px-2 py-1 text-foreground"
      value={current}
      onChange={(e) => {
        const next = e.target.value;
        void i18n.changeLanguage(next);
        localStorage.setItem("lang", next);
      }}
    >
      {supportedLocales.map((l) => (
        <option key={l} value={l}>
          {t(`languages.${l}`)}
        </option>
      ))}
    </select>
  );
};
