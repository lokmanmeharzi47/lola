import translationsData from "@/data/translations.json";
import type { Language } from "./types";

export const DEFAULT_LANGUAGE: Language = "ar";

export const SUPPORTED_LANGUAGES: readonly Language[] = ["ar", "fr", "en"] as const;

export interface LanguageMeta {
  code: Language;
  dir: "rtl" | "ltr";
  nativeLabel: string;
  shortLabel: string;
  locale: string;
}

export const LANGUAGE_META: Record<Language, LanguageMeta> = {
  ar: {
    code: "ar",
    dir: "rtl",
    nativeLabel: "العربية",
    shortLabel: "AR",
    locale: "ar-DZ",
  },
  fr: {
    code: "fr",
    dir: "ltr",
    nativeLabel: "Français",
    shortLabel: "FR",
    locale: "fr-DZ",
  },
  en: {
    code: "en",
    dir: "ltr",
    nativeLabel: "English",
    shortLabel: "EN",
    locale: "en-US",
  },
};

export type TranslationDictionary = (typeof translationsData)["ar"];

export function isSupportedLanguage(value: unknown): value is Language {
  return value === "ar" || value === "fr" || value === "en";
}

export function getDictionary(lang: Language): TranslationDictionary {
  return translationsData[lang] ?? translationsData.ar;
}

export function formatDzd(amount: number, lang: Language): string {
  const formatted = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(Math.round(amount));

  if (lang === "ar") {
    return `${formatted} دج`;
  }
  return `${formatted} DZD`;
}

export function formatUsd(amount: number): string {
  return `$${amount.toFixed(2)} USD`;
}
