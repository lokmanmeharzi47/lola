"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  Check,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
  Truck,
  X,
} from "lucide-react";
import { formatDzd, getDictionary } from "@/lib/i18n";
import type { Book, CartItem, Language } from "@/lib/types";

interface HalimUpsellModalProps {
  lang: Language;
  isOpen: boolean;
  onClose: () => void;
  halimCatalog: Book[];
  cart: CartItem[];
  booksSubtotalDzd: number;
  deliveryFeeDzd: number;
  grandTotalDzd: number;
  isSubmitting: boolean;
  submitError: string | null;
  onAddBook: (bookId: string) => void;
  onUpdateQty: (bookId: string, nextQty: number) => void;
  onConfirmOrder: () => void;
}

export function HalimUpsellModal({
  lang,
  isOpen,
  onClose,
  halimCatalog,
  cart,
  booksSubtotalDzd,
  deliveryFeeDzd,
  grandTotalDzd,
  isSubmitting,
  submitError,
  onAddBook,
  onUpdateQty,
  onConfirmOrder,
}: HalimUpsellModalProps) {
  const t = getDictionary(lang);
  const [showCatalog, setShowCatalog] = useState(false);

  // Reset modal step back to the clean 2-button prompt whenever re-opened
  useEffect(() => {
    if (isOpen) {
      setShowCatalog(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmitting) {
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
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) {
    return null;
  }

  const availableHalimBooks = halimCatalog.filter((book) => book.available);
  const qtyByBook = new Map(cart.map((item) => [item.bookId, item.quantity]));
  const halimAddedCount = availableHalimBooks.reduce(
    (sum, book) => sum + (qtyByBook.get(book.id) ?? 0),
    0
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="halim-upsell-title"
      data-testid="halim-upsell-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-xs"
        onClick={() => {
          if (!isSubmitting) onClose();
        }}
        aria-hidden="true"
      />

      {/* Flat Gothic Modal Container */}
      <div
        className={`gothic-card relative z-10 flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-2xl border-gold-400/35 ${
          showCatalog ? "max-w-3xl" : "max-w-xl"
        }`}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-gold-400/15 bg-obsidian-950/85 px-5 py-4 sm:px-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-300">
              <Truck className="h-3.5 w-3.5 text-crimson-400" aria-hidden="true" />
              <span>{t.upsell.eyebrow}</span>
            </span>

            <h3
              id="halim-upsell-title"
              className="mt-2 font-display text-lg font-bold leading-snug text-gold-200 sm:text-xl"
            >
              {t.upsell.question}
            </h3>

            <p className="mt-1 text-xs text-parchment-300">
              {t.upsell.authorLabel} · {t.upsell.sameDeliveryBadge}
            </p>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label={t.upsell.close}
            className="rounded-lg border border-gold-400/20 bg-obsidian-900 p-2 text-parchment-200 transition hover:border-crimson-500 hover:text-parchment-100 disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Step 1: Compact Prompt vs Step 2: Scrollable Halim Books Container */}
        {!showCatalog ? (
          <div className="space-y-5 p-5 sm:p-6">
            {/* Current order summary strip */}
            <div className="space-y-2 rounded-xl border border-gold-400/20 bg-obsidian-950/75 p-4 text-sm">
              <div className="flex items-center justify-between text-parchment-300">
                <span>{t.checkout.booksSubtotal}</span>
                <span>{formatDzd(booksSubtotalDzd, lang)}</span>
              </div>
              <div className="flex items-center justify-between text-parchment-300">
                <span>{t.checkout.deliveryFee}</span>
                <span>{formatDzd(deliveryFeeDzd, lang)}</span>
              </div>
              <div className="gold-divider my-1.5 h-px w-full opacity-45" />
              <div className="flex items-center justify-between text-base font-bold text-gold-300">
                <span>{t.checkout.total}</span>
                <span>{formatDzd(grandTotalDzd, lang)}</span>
              </div>
            </div>

            {submitError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-crimson-500/50 bg-crimson-950/70 p-3 text-xs text-parchment-100"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-crimson-400"
                  aria-hidden="true"
                />
                <span>{submitError}</span>
              </div>
            )}

            <div className="flex flex-col gap-3">
              <button
                type="button"
                disabled={isSubmitting}
                data-testid="upsell-explore-button"
                onClick={() => setShowCatalog(true)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-crimson-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-crimson-500 disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>{t.upsell.exploreButton}</span>
              </button>

              <button
                type="button"
                disabled={isSubmitting}
                data-testid="upsell-skip-button"
                onClick={onConfirmOrder}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-gold-400/35 bg-obsidian-900 px-5 py-3 text-sm font-semibold text-parchment-100 transition hover:border-gold-300 hover:bg-obsidian-800 disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>{t.checkout.submitting}</span>
                  </>
                ) : (
                  <span>{t.upsell.skipButton}</span>
                )}
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Scrollable Halim Books Container (2 columns on mobile & desktop) */}
            <div
              data-testid="halim-books-container"
              className="flex-1 overflow-y-auto p-3 sm:p-6"
            >
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
                {availableHalimBooks.map((book) => {
                  const qty = qtyByBook.get(book.id) ?? 0;
                  const hasPhotoCover = Boolean(book.coverJpg);

                  return (
                    <article
                      key={book.id}
                      data-testid={`halim-book-${book.id}`}
                      className={`flex flex-col justify-between rounded-xl border p-2.5 transition-colors sm:p-4 ${
                        qty > 0
                          ? "border-crimson-500/60 bg-crimson-950/25"
                          : "border-gold-400/20 bg-obsidian-950/80 hover:border-gold-400/40"
                      }`}
                    >
                      <div>
                        {/* Clean borderless labels & price row */}
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-1 text-[10px] sm:mb-2.5 sm:gap-1.5 sm:text-xs">
                          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5">
                            {book.bestSeller && (
                              <span className="inline-flex items-center gap-0.5 font-semibold text-crimson-400 sm:gap-1">
                                <Sparkles className="h-2.5 w-2.5 text-gold-400 sm:h-3 sm:w-3" aria-hidden="true" />
                                <span>{t.catalog.bestSeller}</span>
                              </span>
                            )}
                            {book.savingsDzd && (
                              <span className="text-success-accent inline-flex items-center gap-0.5 font-semibold sm:gap-1">
                                <Tag className="h-2.5 w-2.5 sm:h-3 sm:w-3" aria-hidden="true" />
                                <span>
                                  {t.upsell.saveLabel} {formatDzd(book.savingsDzd, lang)}
                                </span>
                              </span>
                            )}
                          </div>

                          <span className="font-bold text-gold-300">
                            {formatDzd(book.priceDzd, lang)}
                          </span>
                        </div>

                        {/* Book Cover + Title */}
                        <div className="flex flex-col items-center gap-2 text-center sm:flex-row sm:items-start sm:gap-3 sm:text-start">
                          {hasPhotoCover ? (
                            <picture className="aspect-[7/10] w-24 shrink-0 overflow-hidden rounded-lg bg-transparent sm:w-16">
                              <source srcSet={book.coverWebp} type="image/webp" />
                              <img
                                src={book.coverJpg}
                                alt={book.title[lang]}
                                width={420}
                                height={600}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-cover"
                              />
                            </picture>
                          ) : (
                            <div
                              aria-hidden="true"
                              className="flex h-16 w-12 shrink-0 flex-col items-center justify-between rounded-md border border-gold-400/35 bg-obsidian-900 p-1.5 text-center"
                            >
                              <span className="h-0.5 w-6 bg-crimson-500" />
                              <BookOpen className="h-5 w-5 text-gold-400" />
                              <span className="text-[8px] font-bold tracking-wider text-gold-300 uppercase">
                                HALIM
                              </span>
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <h4 className="font-display text-sm font-bold leading-snug text-gold-200 sm:text-base">
                              {book.title[lang]}
                            </h4>
                            <p className="mt-0.5 line-clamp-2 text-[11px] text-parchment-300 sm:text-xs">
                              {book.subtitle[lang]}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Add button OR Added + Stepper */}
                      <div className="mt-4 border-t border-gold-400/10 pt-3">
                        {qty === 0 ? (
                          <button
                            type="button"
                            onClick={() => onAddBook(book.id)}
                            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-gold-400/35 bg-obsidian-900 px-3 py-2 text-xs font-semibold text-parchment-100 transition hover:border-crimson-500 hover:bg-crimson-600 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
                          >
                            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t.catalog.addToCart}</span>
                          </button>
                        ) : (
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-success-accent inline-flex items-center gap-1 text-xs font-semibold">
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{t.upsell.addedBadge}</span>
                            </span>

                            <div className="inline-flex items-center gap-1 rounded-lg border border-gold-400/30 bg-obsidian-950 p-1">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(book.id, qty - 1)}
                                aria-label={t.catalog.decreaseQty}
                                className="flex h-7 w-7 items-center justify-center rounded-md bg-obsidian-800 text-parchment-100 transition hover:bg-crimson-600 hover:text-white"
                              >
                                <Minus className="h-3 w-3" aria-hidden="true" />
                              </button>
                              <span className="w-6 text-center text-xs font-bold text-parchment-100">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(book.id, qty + 1)}
                                aria-label={t.catalog.increaseQty}
                                className="flex h-7 w-7 items-center justify-center rounded-md bg-crimson-600 text-white transition hover:bg-crimson-500"
                              >
                                <Plus className="h-3 w-3" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Sticky Footer with Live Updated Totals & Final Confirm CTA */}
            <div className="sticky bottom-0 border-t border-gold-400/20 bg-obsidian-950 px-5 py-4 sm:px-6">
              {submitError && (
                <div
                  role="alert"
                  className="mb-3 flex items-start gap-2 rounded-xl border border-crimson-500/50 bg-crimson-950/70 p-3 text-xs text-parchment-100"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-crimson-400"
                    aria-hidden="true"
                  />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-parchment-300">
                <span>
                  {t.checkout.booksSubtotal}:{" "}
                  <strong className="text-parchment-100">
                    {formatDzd(booksSubtotalDzd, lang)}
                  </strong>
                  {halimAddedCount > 0 && (
                    <span className="ms-1.5 text-gold-300">
                      ({t.upsell.halimBooksAdded}: +{halimAddedCount})
                    </span>
                  )}
                </span>
                <span>
                  {t.checkout.deliveryFee}:{" "}
                  <strong className="text-parchment-100">
                    {formatDzd(deliveryFeeDzd, lang)}
                  </strong>
                </span>
              </div>

              <div className="flex flex-col items-stretch justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <span className="block text-[11px] text-parchment-400">
                    {t.checkout.total}
                  </span>
                  <span
                    data-testid="upsell-modal-total"
                    className="font-display text-xl font-bold text-gold-300"
                  >
                    {formatDzd(grandTotalDzd, lang)}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={isSubmitting}
                  data-testid="upsell-confirm-button"
                  onClick={onConfirmOrder}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-crimson-600 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-crimson-500 disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 sm:min-w-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>{t.checkout.submitting}</span>
                    </>
                  ) : (
                    <span>{t.upsell.confirmButton}</span>
                  )}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
