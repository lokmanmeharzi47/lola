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

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <a
          href="#top"
          className="rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
          aria-label={`${t.brand.name} — ${t.brand.latinName}`}
        >
          <BrandMark lang={lang} />
        </a>

        {/* Right Controls: Theme Toggle + Language Switcher + Cart */}
        <div className="flex items-center gap-2 sm:gap-2.5">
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
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold tracking-wider transition-colors sm:px-3 ${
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
            className="relative inline-flex items-center gap-2 rounded-full border border-crimson-500/45 bg-obsidian-900 px-3 py-1.5 text-sm font-medium text-parchment-100 transition hover:border-crimson-400 hover:bg-crimson-950/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
            aria-label={`${t.nav.cart} (${cartCount})`}
          >
            <ShoppingBag className="h-4 w-4 text-gold-300" aria-hidden="true" />
            <span className="hidden sm:inline">{t.nav.cart}</span>
            <span
              className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-bold ${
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
