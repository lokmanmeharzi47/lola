"use client";

import { ShoppingBag } from "lucide-react";
import { getDictionary, LANGUAGE_META, SUPPORTED_LANGUAGES } from "@/lib/i18n";
import type { Language, ThemePreference } from "@/lib/types";
import { BrandMark } from "./BrandMark";
import { ThemeToggle } from "./ThemeToggle";

interface HeaderProps {
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  themePreference: ThemePreference;
  onThemePreferenceChange: (next: ThemePreference) => void;
  cartCount: number;
  onCartClick: () => void;
}

export function Header({
  lang,
  onLanguageChange,
  themePreference,
  onThemePreferenceChange,
  cartCount,
  onCartClick,
}: HeaderProps) {
  const t = getDictionary(lang);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-gold-400/15 bg-obsidian-950/90 backdrop-blur-md">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:start-4 focus:z-50 focus:rounded-md focus:bg-crimson-600 focus:px-3 focus:py-1.5 focus:text-sm focus:text-white"
      >
        {t.nav.skipToContent}
      </a>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-1.5 px-2.5 py-2 sm:gap-3 sm:px-6 sm:py-3 lg:px-8">
        {/* Brand */}
        <a
          href="#top"
          className="min-w-0 shrink rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
          aria-label={`${t.brand.name} — ${t.brand.latinName}`}
        >
          <BrandMark lang={lang} responsiveCompact />
        </a>

        {/* Right Controls: Theme Toggle + Language Switcher + Cart */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2.5">
          <ThemeToggle
            lang={lang}
            preference={themePreference}
            onChange={onThemePreferenceChange}
          />

          <div
            role="group"
            aria-label={t.nav.languageLabel}
            className="inline-flex items-center rounded-full border border-gold-400/20 bg-obsidian-900/95 p-0.5"
          >
            {SUPPORTED_LANGUAGES.map((code) => {
              const meta = LANGUAGE_META[code];
              const isActive = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onLanguageChange(code)}
                  aria-pressed={isActive}
                  aria-label={meta.nativeLabel}
                  title={meta.nativeLabel}
                  className={`inline-flex h-6 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold leading-none tracking-wider transition-colors sm:h-7 sm:px-2.5 sm:text-xs ${
                    isActive
                      ? "bg-gold-400 text-obsidian-950"
                      : "text-parchment-300 hover:text-gold-300"
                  }`}
                >
                  {meta.shortLabel}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onCartClick}
            className="relative inline-flex h-[30px] items-center gap-1 rounded-full border border-crimson-500/45 bg-obsidian-900 px-2 text-xs font-medium text-parchment-100 transition hover:border-crimson-400 hover:bg-crimson-950/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 sm:h-[34px] sm:gap-2 sm:px-3 sm:text-sm"
            aria-label={`${t.nav.cart} (${cartCount})`}
          >
            <ShoppingBag className="h-3.5 w-3.5 text-gold-300 sm:h-4 sm:w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t.nav.cart}</span>
            <span
              className={`inline-flex min-w-4 items-center justify-center rounded-full px-1 text-[11px] font-bold sm:min-w-5 sm:px-1.5 sm:text-xs ${
                cartCount > 0
                  ? "bg-crimson-600 text-white"
                  : "bg-obsidian-800 text-parchment-300"
              }`}
            >
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
