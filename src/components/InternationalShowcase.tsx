"use client";

import { useState } from "react";
import {
  Book,
  BookMarked,
  Clock,
  ExternalLink,
  Globe2,
  Info,
  Tablet,
} from "lucide-react";
import {
  BOOK_FORMATS,
  EDITION_LANGUAGES,
  isFormatPurchasable,
} from "@/lib/amazon";
import { formatUsd, getDictionary } from "@/lib/i18n";
import type {
  BookFormatId,
  EditionLanguage,
  InternationalEditionsData,
  InternationalFormat,
  Language,
} from "@/lib/types";
import { AmazonCountryModal } from "./AmazonCountryModal";

interface InternationalShowcaseProps {
  lang: Language;
  data: InternationalEditionsData;
}

const FORMAT_ICONS: Record<BookFormatId, typeof Tablet> = {
  kindle: Tablet,
  paperback: Book,
  hardcover: BookMarked,
};

export function InternationalShowcase({
  lang,
  data,
}: InternationalShowcaseProps) {
  const t = getDictionary(lang);
  const [selectedEditionLang, setSelectedEditionLang] =
    useState<EditionLanguage>("fr");
  const [activeModalFormat, setActiveModalFormat] =
    useState<InternationalFormat | null>(null);

  const edition = data.editions[selectedEditionLang];
  const visibleFormats = BOOK_FORMATS.map((id) => edition.formats[id]);
  const coverAvif = edition.coverAvif;
  const coverWebp = edition.coverWebp ?? "/assets/books/arousset-el-kasba-kdp-ar.webp";
  const coverJpg = edition.coverJpg ?? "/assets/books/arousset-el-kasba-kdp-ar.jpg";

  return (
    <section
      id="panel-international"
      role="tabpanel"
      aria-labelledby="tab-international"
      className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 lg:px-8"
    >
      {/* Header */}
      <div className="mb-8 text-center">
        <p className="text-xs font-semibold tracking-[0.18em] text-gold-400 uppercase">
          {t.international.eyebrow}
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold text-gold-200 sm:text-4xl">
          {t.international.title}
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-parchment-200">
          {t.international.subtitle}
        </p>
      </div>

      {/* Featured Book Spotlight Card */}
      <div className="gothic-card overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
          {/* Book Cover */}
          <div className="flex justify-center md:col-span-4">
            <div className="relative aspect-[5/8] w-52 overflow-hidden rounded-2xl bg-transparent sm:w-60">
              <picture key={edition.lang} className="block h-full w-full">
                {coverAvif && <source srcSet={coverAvif} type="image/avif" />}
                <source srcSet={coverWebp} type="image/webp" />
                <img
                  src={coverJpg}
                  alt={edition.editionTitle}
                  width={450}
                  height={720}
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </picture>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-gold-300/20"
              />
            </div>
          </div>

          {/* Language Switcher & Edition Summary */}
          <div className="md:col-span-8">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-gold-300">
              <Globe2 className="h-3.5 w-3.5 text-crimson-400" aria-hidden="true" />
              <span>{t.international.exclusiveBadge}</span>
            </span>

            {/* Book Language Selector (FR / EN / AR) */}
            <div className="mt-5">
              <p className="mb-2 text-xs font-semibold tracking-wider text-parchment-400 uppercase">
                {t.international.selectLanguageLabel}
              </p>
              <div
                role="tablist"
                aria-label={t.international.selectLanguageLabel}
                className="inline-flex flex-wrap gap-2 rounded-xl border border-gold-400/20 bg-obsidian-950/90 p-1.5"
              >
                {EDITION_LANGUAGES.map((code) => {
                  const item = data.editions[code];
                  const isActive = selectedEditionLang === code;
                  return (
                    <button
                      key={code}
                      role="tab"
                      type="button"
                      aria-selected={isActive}
                      onClick={() => {
                        setSelectedEditionLang(code);
                        setActiveModalFormat(null);
                      }}
                      className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 ${
                        isActive
                          ? "bg-gold-400 text-obsidian-950"
                          : "text-parchment-200 hover:bg-obsidian-800 hover:text-gold-300"
                      }`}
                    >
                      {item.nativeLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Edition Title & Author Byline */}
            <div className="mt-6">
              <h3
                className="font-display text-2xl font-bold text-parchment-100 sm:text-3xl"
                lang={edition.lang}
                dir={edition.lang === "ar" ? "rtl" : "ltr"}
              >
                {edition.editionTitle}
              </h3>
              <p
                className="mt-1 text-sm font-medium text-gold-300"
                lang={edition.lang}
                dir={edition.lang === "ar" ? "rtl" : "ltr"}
              >
                {edition.authorByline}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-parchment-200">
                {edition.synopsis[lang]}
              </p>
            </div>

            {edition.kdpNote && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-gold-400/25 bg-obsidian-950/80 p-3.5 text-xs leading-relaxed text-gold-200">
                <Info
                  className="mt-0.5 h-4 w-4 shrink-0 text-gold-400"
                  aria-hidden="true"
                />
                <span>{edition.kdpNote[lang]}</span>
              </div>
            )}
          </div>
        </div>

        <div className="gold-divider my-8 h-px w-full opacity-40" />

        {/* 3 Format Cards */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {visibleFormats.map((format) => {
            const Icon = FORMAT_ICONS[format.id];
            const copy = t.international.formats[format.id];
            const isAvailable = isFormatPurchasable(format);

            return (
              <div
                key={`${edition.lang}-${format.id}`}
                className={`flex flex-col rounded-2xl border p-5 transition ${
                  isAvailable
                    ? "border-gold-400/30 bg-obsidian-950/90 hover:border-gold-300/60"
                    : "border-gold-400/12 bg-obsidian-950/45 opacity-75"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-xl border ${
                      isAvailable
                        ? "border-gold-400/35 bg-obsidian-900 text-gold-300"
                        : "border-gold-400/15 bg-obsidian-900/60 text-parchment-400"
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>

                  {isAvailable ? (
                    <span className="text-success-accent inline-flex items-center gap-1.5 text-xs font-semibold">
                      <span className="badge-available-dot h-1.5 w-1.5 rounded-full" aria-hidden="true" />
                      <span>{t.international.available}</span>
                    </span>
                  ) : !format.supported ? (
                    <span className="text-xs font-medium text-parchment-400">
                      {t.international.kindleOnlyBadge}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-gold-300">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.international.comingSoon}</span>
                    </span>
                  )}
                </div>

                <h4 className="mt-4 font-display text-lg font-bold text-gold-200">
                  {copy.title}
                </h4>

                <p className="mt-1.5 flex-1 text-xs leading-relaxed text-parchment-300">
                  {copy.description}
                </p>

                <div className="mt-5 flex items-baseline justify-between gap-2">
                  <span className="text-xl font-bold text-parchment-100">
                    {format.priceUsd !== null ? formatUsd(format.priceUsd) : "—"}
                  </span>
                  {format.asin && (
                    <span className="text-[11px] text-parchment-400" dir="ltr">
                      {t.international.asinLabel}: {format.asin}
                    </span>
                  )}
                </div>

                <div className="mt-4">
                  {isAvailable ? (
                    <button
                      type="button"
                      onClick={() => setActiveModalFormat(format)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-crimson-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-crimson-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
                    >
                      <span>{t.international.buyOnAmazon}</span>
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-gold-400/15 bg-obsidian-900/70 px-4 py-2.5 text-xs font-semibold text-parchment-400"
                    >
                      <span>
                        {format.supported
                          ? t.international.comingSoon
                          : t.international.notSupported}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 14-Marketplace Amazon Country Picker Modal */}
      <AmazonCountryModal
        lang={lang}
        isOpen={activeModalFormat !== null}
        onClose={() => setActiveModalFormat(null)}
        edition={edition}
        format={activeModalFormat}
        marketplaces={data.marketplaces}
      />
    </section>
  );
}
