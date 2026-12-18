"use client";

import { getDictionary } from "@/lib/i18n";
import type { Language } from "@/lib/types";
import { BrandMark } from "./BrandMark";

interface FooterProps {
  lang: Language;
}

export function Footer({ lang }: FooterProps) {
  const t = getDictionary(lang);
  const year = new Date().getFullYear();

  return (
    <footer className="no-print mt-20 border-t border-gold-400/15 bg-obsidian-900/75">
      <div className="gold-divider h-px w-full opacity-60" aria-hidden="true" />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:items-start">
          <div>
            <BrandMark lang={lang} />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-parchment-300">
              {t.footer.about}
            </p>
          </div>

          <div className="space-y-2.5 text-sm text-parchment-300">
            <p className="font-display text-base font-semibold text-gold-300">
              {t.regionSwitcher.algeriaTitle}
            </p>
            <p>{t.footer.algeriaCoverage}</p>
            <p className="text-xs text-parchment-400">{t.checkout.codNotice}</p>
          </div>

          <div className="space-y-2.5 text-sm text-parchment-300">
            <p className="font-display text-base font-semibold text-gold-300">
              {t.regionSwitcher.internationalTitle}
            </p>
            <p>{t.footer.internationalCoverage}</p>
            <p className="text-xs text-parchment-400">{t.brand.author}</p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-gold-400/10 pt-6 text-xs text-parchment-400 sm:flex-row">
          <p>
            © {year} {t.brand.name} — {t.brand.latinName}. {t.footer.rights}.
          </p>
          <p className="tracking-widest text-gold-300 uppercase">
            LOLA DZ · ALGIERS
          </p>
        </div>
      </div>
    </footer>
  );
}
