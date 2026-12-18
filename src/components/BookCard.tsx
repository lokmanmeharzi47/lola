"use client";

import { BookOpen, Clock, Minus, Plus, ShoppingBag, Sparkles } from "lucide-react";
import { formatDzd, getDictionary } from "@/lib/i18n";
import type { Book, Language } from "@/lib/types";

interface BookCardProps {
  book: Book;
  lang: Language;
  quantityInCart: number;
  onAdd: (bookId: string) => void;
  onUpdateQty: (bookId: string, nextQty: number) => void;
}

export function BookCard({
  book,
  lang,
  quantityInCart,
  onAdd,
  onUpdateQty,
}: BookCardProps) {
  const t = getDictionary(lang);

  return (
    <article
      className={`gothic-card group relative flex flex-col overflow-hidden rounded-xl transition-colors duration-200 sm:rounded-2xl ${
        book.available ? "" : "opacity-95"
      }`}
    >
      {/* Top Book Cover Stage */}
      <div className="relative overflow-hidden bg-obsidian-950 p-2.5 pb-2 sm:p-4 sm:pb-3">
        {/* Clean borderless editorial status labels */}
        <div className="mb-2 flex flex-wrap items-center justify-between gap-1 text-[10px] sm:mb-3 sm:gap-2 sm:text-xs">
          {book.bestSeller ? (
            <span className="inline-flex items-center gap-0.5 font-semibold text-crimson-400 sm:gap-1">
              <Sparkles className="h-3 w-3 text-gold-400 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
              <span>{t.catalog.bestSeller}</span>
            </span>
          ) : (
            <span className="truncate font-medium text-parchment-300">
              {book.genre[lang]}
            </span>
          )}

          {book.available ? (
            <span className="text-success-accent inline-flex items-center gap-1 font-semibold sm:gap-1.5">
              <span className="badge-available-dot h-1.5 w-1.5 rounded-full" aria-hidden="true" />
              <span>{t.catalog.available}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 font-semibold text-gold-300">
              <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
              <span>{t.catalog.comingSoon}</span>
            </span>
          )}
        </div>

        {/* Cover Frame */}
        <div className="relative mx-auto aspect-[7/10] w-full max-w-[148px] overflow-hidden rounded-lg bg-transparent transition-transform duration-500 group-hover:scale-[1.02] sm:max-w-[192px] sm:rounded-xl">
          <picture className="block h-full w-full">
            <source srcSet={book.coverWebp} type="image/webp" />
            <img
              src={book.coverJpg}
              alt={`${book.title[lang]} — Lola DZ`}
              width={420}
              height={600}
              loading="lazy"
              decoding="async"
              className={`h-full w-full object-cover ${
                !book.available ? "saturate-[0.72]" : ""
              }`}
            />
          </picture>

          {!book.available && (
            <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-black/80 via-black/20 to-transparent p-2 sm:p-3">
              <span className="text-[10px] font-bold tracking-wider text-amber-200 uppercase sm:text-xs">
                {t.catalog.comingSoon}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Book Details */}
      <div className="flex flex-1 flex-col p-3 pt-2.5 sm:p-5 sm:pt-4">
        <div className="flex flex-col gap-0.5 sm:flex-row sm:items-start sm:justify-between sm:gap-2">
          <div className="min-w-0">
            <h3 className="font-display text-base font-bold leading-snug text-gold-200 sm:text-xl">
              {book.title[lang]}
            </h3>
            {lang !== "ar" && (
              <p className="text-[11px] font-medium text-parchment-400 sm:text-xs" lang="ar" dir="rtl">
                {book.title.ar}
              </p>
            )}
          </div>
          <p className="shrink-0 text-sm font-bold text-gold-300 sm:text-base">
            {formatDzd(book.priceDzd, lang)}
          </p>
        </div>

        <p className="mt-1 line-clamp-1 text-[11px] font-medium text-crimson-400/95 sm:mt-2 sm:line-clamp-none sm:text-xs">
          {book.subtitle[lang]}
        </p>

        <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-parchment-200 sm:mt-2.5 sm:line-clamp-none sm:text-sm">
          {book.description[lang]}
        </p>

        {book.pages && (
          <div className="mt-2 flex items-center gap-1 text-[11px] text-parchment-400 sm:mt-3 sm:gap-1.5 sm:text-xs">
            <BookOpen className="h-3 w-3 text-gold-500/80 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
            <span>
              {book.pages} {t.catalog.pages}
            </span>
          </div>
        )}

        {/* Action Button or Stepper */}
        <div className="mt-3 border-t border-gold-400/10 pt-3 sm:mt-5 sm:pt-4">
          {!book.available ? (
            <button
              type="button"
              disabled
              className="inline-flex w-full cursor-not-allowed items-center justify-center gap-1.5 rounded-lg border border-gold-400/15 bg-obsidian-950/70 px-2.5 py-2 text-xs font-semibold text-parchment-400 sm:gap-2 sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm"
            >
              <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
              <span>{t.catalog.comingSoon}</span>
            </button>
          ) : quantityInCart === 0 ? (
            <button
              type="button"
              onClick={() => onAdd(book.id)}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-crimson-600 px-2.5 py-2 text-xs font-semibold text-white transition hover:bg-crimson-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 sm:gap-2 sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm"
            >
              <ShoppingBag className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
              <span>{t.catalog.addToCart}</span>
            </button>
          ) : (
            <div className="flex items-center justify-between gap-1 rounded-lg border border-gold-400/35 bg-obsidian-950/90 p-1 sm:gap-2 sm:rounded-xl sm:p-1.5">
              <button
                type="button"
                onClick={() => onUpdateQty(book.id, quantityInCart - 1)}
                aria-label={t.catalog.decreaseQty}
                className="flex h-7 w-7 items-center justify-center rounded-md bg-obsidian-800 text-parchment-100 transition hover:bg-crimson-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 sm:h-9 sm:w-9 sm:rounded-lg"
              >
                <Minus className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
              </button>

              <div className="text-center leading-tight">
                <span className="hidden text-xs font-medium text-gold-300 sm:block">
                  {t.catalog.inCart}
                </span>
                <span className="text-xs font-bold text-parchment-100 sm:text-sm">
                  {quantityInCart}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onUpdateQty(book.id, quantityInCart + 1)}
                aria-label={t.catalog.increaseQty}
                className="flex h-7 w-7 items-center justify-center rounded-md bg-crimson-600 text-white transition hover:bg-crimson-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 sm:h-9 sm:w-9 sm:rounded-lg"
              >
                <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
