"use client";

import { Globe2, MapPin } from "lucide-react";
import { getDictionary } from "@/lib/i18n";
import type { Language, RegionTab } from "@/lib/types";

interface RegionSwitcherProps {
  lang: Language;
  activeRegion: RegionTab;
  onChange: (region: RegionTab) => void;
}

export function RegionSwitcher({
  lang,
  activeRegion,
  onChange,
}: RegionSwitcherProps) {
  const t = getDictionary(lang);

  return (
    <section
      id="region-switcher"
      aria-label={t.regionSwitcher.label}
      className="mx-auto max-w-4xl px-4 pt-5 sm:px-6 sm:pt-7 lg:px-8"
    >
      <div
        role="tablist"
        aria-label={t.regionSwitcher.label}
        className="grid grid-cols-1 gap-2 rounded-2xl border border-gold-400/25 bg-obsidian-900/95 p-1.5 sm:grid-cols-2"
      >
        <button
          role="tab"
          id="tab-algeria"
          aria-selected={activeRegion === "algeria"}
          aria-controls="panel-algeria"
          type="button"
          onClick={() => onChange("algeria")}
          className={`group flex items-center gap-3.5 rounded-xl px-4 py-3 text-start transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 ${
            activeRegion === "algeria"
              ? "bg-crimson-600 text-white"
              : "bg-obsidian-950/60 text-parchment-200 hover:bg-obsidian-800/80"
          }`}
        >
          <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
              activeRegion === "algeria"
                ? "border-white/25 bg-black/25 text-amber-100"
                : "border-gold-400/20 bg-obsidian-900 text-crimson-400 group-hover:border-gold-400/40"
            }`}
          >
            <MapPin className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-lg font-bold leading-snug">
              {t.regionSwitcher.algeriaTitle}
            </span>
            <span
              className={`mt-0.5 block text-xs ${
                activeRegion === "algeria"
                  ? "text-white/95"
                  : "text-parchment-300"
              }`}
            >
              {t.regionSwitcher.algeriaSubtitle}
            </span>
          </span>
        </button>

        <button
          role="tab"
          id="tab-international"
          aria-selected={activeRegion === "international"}
          aria-controls="panel-international"
          type="button"
          onClick={() => onChange("international")}
          className={`group flex items-center gap-3.5 rounded-xl px-4 py-3 text-start transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 ${
            activeRegion === "international"
              ? "bg-gold-400 text-obsidian-950"
              : "bg-obsidian-950/60 text-parchment-200 hover:bg-obsidian-800/80"
          }`}
        >
          <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
              activeRegion === "international"
                ? "border-obsidian-950/20 bg-obsidian-950/15 text-obsidian-950"
                : "border-gold-400/20 bg-obsidian-900 text-gold-400 group-hover:border-gold-400/40"
            }`}
          >
            <Globe2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-lg font-bold leading-snug">
              {t.regionSwitcher.internationalTitle}
            </span>
            <span
              className={`mt-0.5 block text-xs ${
                activeRegion === "international"
                  ? "text-obsidian-950/90"
                  : "text-parchment-300"
              }`}
            >
              {t.regionSwitcher.internationalSubtitle}
            </span>
          </span>
        </button>
      </div>
    </section>
  );
}
