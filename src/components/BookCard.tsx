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
      className={`gothic-card group relative flex flex-col overflow-hidden rounded-2xl transition-colors duration-200 ${
        book.available ? "" : "opacity-95"
      }`}
    >
      {/* Top Book Cover Stage */}
      <div className="relative overflow-hidden bg-obsidian-950 p-4 pb-3">
        {/* Clean borderless editorial status labels */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          {book.bestSeller ? (
            <span className="inline-flex items-center gap-1 font-semibold text-crimson-400">
              <Sparkles className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
              <span>{t.catalog.bestSeller}</span>
            </span>
          ) : (
            <span className="font-medium text-parchment-300">
              {book.genre[lang]}
            </span>
          )}

          {book.available ? (
            <span className="text-success-accent inline-flex items-center gap-1.5 font-semibold">
              <span className="badge-available-dot h-1.5 w-1.5 rounded-full" aria-hidden="true" />
              <span>{t.catalog.available}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 font-semibold text-gold-300">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.catalog.comingSoon}</span>
            </span>
          )}
        </div>

        {/* Cover Frame */}
        <div className="relative mx-auto aspect-[3/4] w-48 overflow-hidden rounded-xl bg-obsidian-900 transition-transform duration-500 group-hover:scale-[1.02] sm:w-52">
          <picture className="block h-full w-full">
            <source srcSet={book.coverWebp} type="image/webp" />
            <img
              src={book.coverJpg}
              alt={`${book.title[lang]} — Lola DZ`}
              width={480}
              height={640}
              loading="lazy"
              decoding="async"
              className={`h-full w-full object-cover ${
                !book.available ? "saturate-[0.72]" : ""
              }`}
            />
          </picture>

          {!book.available && (
            <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-black/80 via-black/20 to-transparent p-3">
              <span className="text-xs font-bold tracking-wider text-amber-200 uppercase">
                {t.catalog.comingSoon}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Book Details */}
      <div className="flex flex-1 flex-col p-5 pt-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-xl font-bold leading-snug text-gold-200">
              {book.title[lang]}
            </h3>
            {lang !== "ar" && (
              <p className="text-xs font-medium text-parchment-400" lang="ar" dir="rtl">
                {book.title.ar}
              </p>
            )}
          </div>
          <p className="shrink-0 text-base font-bold text-gold-300">
            {formatDzd(book.priceDzd, lang)}
          </p>
        </div>

        <p className="mt-2 text-xs font-medium text-crimson-400/95">
          {book.subtitle[lang]}
        </p>

        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-parchment-200">
          {book.description[lang]}
        </p>

        {book.pages && (
          <div className="mt-3 flex items-center gap-1.5 text-xs text-parchment-400">
            <BookOpen className="h-3.5 w-3.5 text-gold-500/80" aria-hidden="true" />
            <span>
              {book.pages} {t.catalog.pages}
            </span>
          </div>
        )}

        {/* Action Button or Stepper */}
        <div className="mt-5 border-t border-gold-400/10 pt-4">
          {!book.available ? (
            <button
              type="button"
              disabled
              className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-gold-400/15 bg-obsidian-950/70 px-4 py-2.5 text-sm font-semibold text-parchment-400"
            >
              <Clock className="h-4 w-4" aria-hidden="true" />
              <span>{t.catalog.comingSoon}</span>
            </button>
          ) : quantityInCart === 0 ? (
            <button
              type="button"
              onClick={() => onAdd(book.id)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-crimson-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-crimson-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>{t.catalog.addToCart}</span>
            </button>
          ) : (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-gold-400/35 bg-obsidian-950/90 p-1.5">
              <button
                type="button"
                onClick={() => onUpdateQty(book.id, quantityInCart - 1)}
                aria-label={t.catalog.decreaseQty}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-obsidian-800 text-parchment-100 transition hover:bg-crimson-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="text-center">
                <span className="block text-xs font-medium text-gold-300">
                  {t.catalog.inCart}
                </span>
                <span className="text-sm font-bold text-parchment-100">
                  {quantityInCart}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onUpdateQty(book.id, quantityInCart + 1)}
                aria-label={t.catalog.increaseQty}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-crimson-600 text-white transition hover:bg-crimson-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
