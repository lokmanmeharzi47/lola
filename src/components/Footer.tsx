"use client";

import { getDictionary } from "@/lib/i18n";
import type { Language } from "@/lib/types";
import { BrandMark } from "./BrandMark";
import {
  WHATSAPP_DISPLAY_PHONE,
  WHATSAPP_HREF,
  WHATSAPP_RAW_PHONE,
  WhatsAppIcon,
} from "./WhatsAppButton";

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
            <a
              href={WHATSAPP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${t.whatsapp.label} (${WHATSAPP_RAW_PHONE})`}
              className="mt-1 inline-flex items-center gap-2 rounded-full border border-[#25D366]/40 bg-[#25D366]/10 px-3.5 py-1.5 text-xs font-semibold text-parchment-100 transition hover:border-[#25D366] hover:bg-[#25D366]/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0 text-[#25D366]" />
              <span>{t.whatsapp.shortLabel}</span>
              <span className="text-gold-300" dir="ltr">
                {WHATSAPP_DISPLAY_PHONE}
              </span>
            </a>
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
