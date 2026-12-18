"use client";

import { useEffect } from "react";
import { ExternalLink, Globe2, X } from "lucide-react";
import {
  isFormatPurchasable,
  resolveFormatMarketplaceUrl,
  resolveMarketplaceDomain,
} from "@/lib/amazon";
import { formatUsd, getDictionary } from "@/lib/i18n";
import type {
  AmazonMarketplace,
  BookFormatId,
  InternationalEdition,
  InternationalFormat,
  Language,
} from "@/lib/types";
import { CountryFlag } from "./CountryFlag";

interface AmazonCountryModalProps {
  lang: Language;
  isOpen: boolean;
  onClose: () => void;
  edition: InternationalEdition;
  format: InternationalFormat | null;
  marketplaces: AmazonMarketplace[];
}

export function AmazonCountryModal({
  lang,
  isOpen,
  onClose,
  edition,
  format,
  marketplaces,
}: AmazonCountryModalProps) {
  const t = getDictionary(lang);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !format || !isFormatPurchasable(format)) {
    return null;
  }

  const formatMeta = t.international.formats[format.id as BookFormatId];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="amazon-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Panel */}
      <div className="gothic-card relative z-10 flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border-gold-400/35">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-gold-400/15 bg-obsidian-950/75 px-5 py-4 sm:px-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-gold-400 uppercase">
              <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Amazon KDP · 14 Marketplaces</span>
            </div>
            <h3
              id="amazon-modal-title"
              className="mt-1 font-display text-xl font-bold text-gold-200 sm:text-2xl"
            >
              {t.international.modal.title}
            </h3>
            <p className="mt-1 text-xs text-parchment-300">
              {edition.editionTitle} ({edition.authorByline}) — {formatMeta.title}
              {format.priceUsd !== null ? ` · ${formatUsd(format.priceUsd)}` : ""}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.international.modal.close}
            className="rounded-lg border border-gold-400/20 bg-obsidian-900 p-2 text-parchment-200 transition hover:border-crimson-500 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Country Grid */}
        <div className="overflow-y-auto p-5 sm:p-6">
          <p className="mb-4 text-xs text-parchment-400">
            {t.international.modal.subtitle}
            {format.asin && (
              <>
                {" "}
                · {t.international.asinLabel}:{" "}
                <code className="rounded bg-obsidian-950 px-1.5 py-0.5 text-gold-300">
                  {format.asin}
                </code>
              </>
            )}
          </p>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {marketplaces.map((marketplace) => {
              const resolvedDomain = resolveMarketplaceDomain(marketplace, format.id);
              const isRegionalFallback = resolvedDomain !== marketplace.domain;
              const href = resolveFormatMarketplaceUrl(format, resolvedDomain);
              if (!href) return null;
              return (
                <a
                  key={marketplace.code}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-3 rounded-xl border border-gold-400/20 bg-obsidian-950/85 px-3.5 py-3 transition hover:border-gold-400/60 hover:bg-obsidian-800/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span
                      className="flex h-9 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gold-400/20 bg-obsidian-900 p-1"
                      aria-hidden="true"
                    >
                      <CountryFlag code={marketplace.code} className="h-5 w-7 rounded-[2px]" />
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-1.5 text-sm font-semibold text-parchment-100 group-hover:text-gold-200">
                        <span className="truncate">{marketplace.name[lang]}</span>
                        <span className="text-[11px] font-bold text-gold-300">
                          {marketplace.code}
                        </span>
                      </span>
                      <span className="block text-xs text-parchment-400" dir="ltr">
                        {isRegionalFallback ? `via ${resolvedDomain}` : resolvedDomain}
                      </span>
                    </span>
                  </span>

                  <ExternalLink
                    className="h-4 w-4 shrink-0 text-gold-400/75 transition group-hover:text-gold-300"
                    aria-hidden="true"
                  />
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
