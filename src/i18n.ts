import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import zhHans from "./locales/zh-Hans/translation.json";
import zhHant from "./locales/zh-Hant/translation.json";
import en from "./locales/en/translation.json";
import ja from "./locales/ja/translation.json";
import vi from "./locales/vi/translation.json";
import zhHansTk from "./locales/zh-Hans/tk-radar.json";
import zhHantTk from "./locales/zh-Hant/tk-radar.json";
import enTk from "./locales/en/tk-radar.json";
import jaTk from "./locales/ja/tk-radar.json";
import viTk from "./locales/vi/tk-radar.json";
import {
  bootLanguageFromDocument,
  defaultLocale,
  readLanguagePreference,
} from "./lib/locale";

const canUseDom = typeof window !== "undefined" && typeof document !== "undefined";

/** Captured before init so a prerender boot language cannot overwrite the visitor preference. */
export const bootLanguagePreference = canUseDom
  ? readLanguagePreference(
      window.location.search,
      window.localStorage.getItem("i18nextLng"),
      window.navigator.language,
    )
  : null;

const bootLng = canUseDom ? bootLanguageFromDocument(document) : undefined;

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      "zh-Hans": { translation: zhHans, tkRadar: zhHansTk },
      "zh-Hant": { translation: zhHant, tkRadar: zhHantTk },
      en: { translation: en, tkRadar: enTk },
      ja: { translation: ja, tkRadar: jaTk },
      vi: { translation: vi, tkRadar: viTk },
    },
    ...(bootLng ? { lng: bootLng } : {}),
    fallbackLng: ["en", defaultLocale],
    interpolation: { escapeValue: false },
    detection: {
      order: ["querystring", "localStorage", "navigator"],
      lookupQuerystring: "lang",
      caches: ["localStorage"],
    },
    react: {
      useSuspense: false,
    },
  });

export default i18n;
