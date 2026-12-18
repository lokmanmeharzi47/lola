"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Home,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
} from "lucide-react";
import {
  getCartSubtotalDzd,
  getCartTotalCount,
  LAST_ORDER_SESSION_KEY,
} from "@/lib/cart";
import { formatDzd, getDictionary } from "@/lib/i18n";
import type {
  Book,
  CartItem,
  DeliveryType,
  Language,
  OrderReceipt,
  Wilaya,
} from "@/lib/types";
import {
  generateUuidV4,
  isValidAlgerianPhone,
} from "@/lib/validation";
import { HalimUpsellModal } from "./HalimUpsellModal";

interface CartAndCheckoutProps {
  lang: Language;
  catalog: Book[];
  halimCatalog: Book[];
  wilayas: Wilaya[];
  cart: CartItem[];
  onAddToCart: (bookId: string) => void;
  onUpdateQty: (bookId: string, quantity: number) => void;
  onRemoveItem: (bookId: string) => void;
  onClearCart: () => void;
}

export function CartAndCheckout({
  lang,
  catalog,
  halimCatalog,
  wilayas,
  cart,
  onAddToCart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartAndCheckoutProps) {
  const router = useRouter();
  const t = getDictionary(lang);

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [wilayaCode, setWilayaCode] = useState("16"); // Default Algiers
  const [deliveryType, setDeliveryType] = useState<DeliveryType>("home");
  const [commune, setCommune] = useState("");
  const [address, setAddress] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot field

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUpsellOpen, setIsUpsellOpen] = useState(false);

  // Stable UUID v4 Idempotency-Key per checkout session (preserved across the pre-confirmation upsell step)
  const idempotencyKeyRef = useRef<string>(generateUuidV4());
  const submittingRef = useRef<boolean>(false);

  const allBooks = useMemo(
    () => [...catalog, ...halimCatalog],
    [catalog, halimCatalog]
  );

  const catalogById = useMemo(
    () => new Map(allBooks.map((book) => [book.id, book])),
    [allBooks]
  );

  const hasAvailableHalimUpsell = useMemo(
    () => halimCatalog.some((book) => book.available),
    [halimCatalog]
  );

  const selectedWilaya = useMemo(
    () => wilayas.find((w) => w.code === wilayaCode) ?? null,
    [wilayas, wilayaCode]
  );

  const stopDeskAvailable =
    selectedWilaya !== null && selectedWilaya.stopDeskPrice !== null;

  // Automatically disable Stop Desk & switch back to Home Delivery when chosen wilaya has no pickup office
  useEffect(() => {
    if (!stopDeskAvailable && deliveryType === "stopDesk") {
      setDeliveryType("home");
    }
  }, [stopDeskAvailable, deliveryType]);

  const totalItems = getCartTotalCount(cart);
  const booksSubtotal = getCartSubtotalDzd(cart, allBooks);
  const deliveryFee = selectedWilaya
    ? deliveryType === "stopDesk" && selectedWilaya.stopDeskPrice !== null
      ? selectedWilaya.stopDeskPrice
      : selectedWilaya.homePrice
    : 0;
  const grandTotal = booksSubtotal + (totalItems > 0 ? deliveryFee : 0);

  function resolveErrorMessage(code: string): string {
    const errors = t.errors as Record<string, string>;
    return errors[code] ?? t.errors.serverError;
  }

  function validateForm(): boolean {
    const nextErrors: Record<string, string> = {};

    if (cart.length === 0) {
      nextErrors.items = "emptyCart";
    }
    if (customerName.trim().length < 2) {
      nextErrors.customerName = "invalidName";
    }
    if (!isValidAlgerianPhone(phone)) {
      nextErrors.phone = "invalidPhone";
    }
    if (!selectedWilaya) {
      nextErrors.wilayaCode = "invalidWilaya";
    }
    if (deliveryType === "stopDesk" && !stopDeskAvailable) {
      nextErrors.deliveryType = "stopDeskNotAvailable";
    }
    if (commune.trim().length < 2) {
      nextErrors.commune = "invalidCommune";
    }
    if (deliveryType === "home" && address.trim().length < 4) {
      nextErrors.address = "invalidAddress";
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function submitOrderToApi() {
    if (submittingRef.current) {
      return;
    }

    setSubmitError(null);

    if (!validateForm()) {
      setIsUpsellOpen(false);
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKeyRef.current,
        },
        body: JSON.stringify({
          items: cart.map(({ bookId, quantity }) => ({ bookId, quantity })),
          customerName: customerName.trim(),
          phone: phone.trim(),
          wilayaCode,
          commune: commune.trim(),
          address: address.trim(),
          deliveryType,
          authorSignature: false,
          dedicationName: "",
          language: lang,
          website, // Honeypot
        }),
      });

      let data: {
        ok?: boolean;
        order?: OrderReceipt;
        errorCode?: string;
        fieldErrors?: Record<string, string>;
      } = {};
      try {
        data = (await response.json()) as typeof data;
      } catch {
        // Non-JSON gateway/server error response
      }

      if (!response.ok || !data.ok || !data.order) {
        if (data.fieldErrors && Object.keys(data.fieldErrors).length > 0) {
          setFieldErrors(data.fieldErrors);
          setIsUpsellOpen(false);
        }
        setSubmitError(resolveErrorMessage(data.errorCode ?? "serverError"));
        return;
      }

      try {
        window.sessionStorage.setItem(
          LAST_ORDER_SESSION_KEY,
          JSON.stringify(data.order)
        );
      } catch {
        // Ignore sessionStorage exceptions
      }

      idempotencyKeyRef.current = generateUuidV4();
      setIsUpsellOpen(false);
      onClearCart();
      router.push("/merci");
    } catch {
      setSubmitError(t.errors.networkError);
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    if (!validateForm()) {
      return;
    }

    // Open Pre-Confirmation Halim Upsell Modal before final submission
    if (hasAvailableHalimUpsell) {
      setIsUpsellOpen(true);
      return;
    }

    await submitOrderToApi();
  }

  return (
    <aside
      id="checkout-section"
      aria-labelledby="checkout-heading"
      className="gothic-card rounded-2xl p-5 sm:p-6 lg:sticky lg:top-24"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-gold-400/15 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-crimson-500/40 bg-crimson-950/70 text-gold-300">
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3
              id="checkout-heading"
              className="font-display text-lg font-bold text-gold-200"
            >
              {t.checkout.title}
            </h3>
            <p className="text-xs text-parchment-400">
              {t.checkout.itemsCount}: {totalItems}
            </p>
          </div>
        </div>

        {cart.length > 0 && (
          <button
            type="button"
            onClick={onClearCart}
            className="text-xs font-medium text-parchment-400 underline-offset-4 transition hover:text-crimson-400 hover:underline"
          >
            {t.checkout.clearCart}
          </button>
        )}
      </div>

      {/* Cart Items */}
      {cart.length === 0 ? (
        <div className="my-6 rounded-xl border border-dashed border-gold-400/20 bg-obsidian-950/50 px-4 py-8 text-center">
          <ShoppingBag
            className="mx-auto h-8 w-8 text-gold-500/50"
            aria-hidden="true"
          />
          <p className="mt-3 font-display text-base font-semibold text-parchment-200">
            {t.checkout.emptyTitle}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-parchment-400">
            {t.checkout.emptySubtitle}
          </p>
        </div>
      ) : (
        <ul className="my-4 space-y-3" aria-label={t.nav.cart}>
          {cart.map((item) => {
            const book = catalogById.get(item.bookId);
            if (!book) return null;
            return (
              <li
                key={item.bookId}
                className="flex items-center gap-3 rounded-xl border border-gold-400/15 bg-obsidian-950/75 p-2.5"
              >
                {book.coverJpg ? (
                  <picture className="h-14 w-10 shrink-0 overflow-hidden rounded-md border border-gold-400/20">
                    <source srcSet={book.coverWebp} type="image/webp" />
                    <img
                      src={book.coverJpg}
                      alt={book.title[lang]}
                      width={40}
                      height={56}
                      className="h-full w-full object-cover"
                    />
                  </picture>
                ) : (
                  <div
                    aria-hidden="true"
                    className="flex h-14 w-10 shrink-0 items-center justify-center rounded-md border border-gold-400/30 bg-obsidian-900 text-gold-400"
                  >
                    <BookOpen className="h-4 w-4" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-sm font-bold text-gold-200">
                    {book.title[lang]}
                  </p>
                  <p className="text-xs text-parchment-300">
                    {formatDzd(book.priceDzd * item.quantity, lang)}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onUpdateQty(item.bookId, item.quantity - 1)}
                    aria-label={t.catalog.decreaseQty}
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-gold-400/20 bg-obsidian-900 text-parchment-200 hover:border-crimson-500"
                  >
                    <Minus className="h-3 w-3" aria-hidden="true" />
                  </button>
                  <span className="w-6 text-center text-xs font-bold text-parchment-100">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateQty(item.bookId, item.quantity + 1)}
                    aria-label={t.catalog.increaseQty}
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-gold-400/20 bg-obsidian-900 text-parchment-200 hover:border-crimson-500"
                  >
                    <Plus className="h-3 w-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.bookId)}
                    aria-label={t.catalog.remove}
                    className="ms-1 flex h-7 w-7 items-center justify-center rounded-md text-parchment-400 transition hover:bg-crimson-950 hover:text-crimson-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Checkout Form */}
      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        {/* Hidden Honeypot Anti-Bot Field */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="website-field">Website</label>
          <input
            id="website-field"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        {/* Customer Info */}
        <div className="space-y-3 border-t border-gold-400/10 pt-4">
          <p className="text-xs font-semibold tracking-wider text-gold-400 uppercase">
            {t.checkout.customerSectionTitle}
          </p>

          {/* Full Name */}
          <div>
            <label
              htmlFor="customer-name"
              className="mb-1 block text-xs font-medium text-parchment-200"
            >
              {t.checkout.fullNameLabel} *
            </label>
            <input
              id="customer-name"
              name="customerName"
              type="text"
              autoComplete="name"
              required
              value={customerName}
              onChange={(e) => {
                setCustomerName(e.target.value);
                if (fieldErrors.customerName) {
                  setFieldErrors((prev) => ({ ...prev, customerName: "" }));
                }
              }}
              placeholder={t.checkout.fullNamePlaceholder}
              aria-invalid={Boolean(fieldErrors.customerName)}
              className="w-full rounded-lg border border-gold-400/20 bg-obsidian-950 px-3 py-2.5 text-sm text-parchment-100 placeholder:text-parchment-400 focus:border-gold-400 focus:outline-none"
            />
            {fieldErrors.customerName && (
              <p className="mt-1 text-xs text-crimson-400">
                {resolveErrorMessage(fieldErrors.customerName)}
              </p>
            )}
          </div>

          {/* Phone */}
          <div>
            <label
              htmlFor="customer-phone"
              className="mb-1 block text-xs font-medium text-parchment-200"
            >
              {t.checkout.phoneLabel} *
            </label>
            <input
              id="customer-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              dir="ltr"
              autoComplete="tel"
              required
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (fieldErrors.phone) {
                  setFieldErrors((prev) => ({ ...prev, phone: "" }));
                }
              }}
              placeholder={t.checkout.phonePlaceholder}
              aria-invalid={Boolean(fieldErrors.phone)}
              className="w-full rounded-lg border border-gold-400/20 bg-obsidian-950 px-3 py-2.5 text-start text-sm text-parchment-100 placeholder:text-parchment-400 focus:border-gold-400 focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-parchment-400">
              {t.checkout.phoneHint}
            </p>
            {fieldErrors.phone && (
              <p className="mt-1 text-xs text-crimson-400">
                {resolveErrorMessage(fieldErrors.phone)}
              </p>
            )}
          </div>

          {/* Wilaya (All 58) */}
          <div>
            <label
              htmlFor="customer-wilaya"
              className="mb-1 block text-xs font-medium text-parchment-200"
            >
              {t.checkout.wilayaLabel} *
            </label>
            <select
              id="customer-wilaya"
              name="wilayaCode"
              value={wilayaCode}
              onChange={(e) => {
                setWilayaCode(e.target.value);
                if (fieldErrors.wilayaCode) {
                  setFieldErrors((prev) => ({ ...prev, wilayaCode: "" }));
                }
              }}
              className="w-full rounded-lg border border-gold-400/20 bg-obsidian-950 px-3 py-2.5 text-sm text-parchment-100 focus:border-gold-400 focus:outline-none"
            >
              <option value="">{t.checkout.wilayaPlaceholder}</option>
              {wilayas.map((wilaya) => (
                <option key={wilaya.code} value={wilaya.code}>
                  {wilaya.code} — {wilaya.name[lang]}
                </option>
              ))}
            </select>
            {fieldErrors.wilayaCode && (
              <p className="mt-1 text-xs text-crimson-400">
                {resolveErrorMessage(fieldErrors.wilayaCode)}
              </p>
            )}
          </div>

          {/* Delivery Method (Home vs Stop Desk) */}
          <div>
            <span className="mb-1.5 block text-xs font-medium text-parchment-200">
              {t.checkout.deliveryMethodLabel} *
            </span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setDeliveryType("home")}
                aria-pressed={deliveryType === "home"}
                className={`flex flex-col items-start rounded-xl border p-3 text-start transition ${
                  deliveryType === "home"
                    ? "border-crimson-500 bg-crimson-950/50 text-parchment-100"
                    : "border-gold-400/20 bg-obsidian-950/80 text-parchment-300 hover:border-gold-400/40"
                }`}
              >
                <span className="flex items-center gap-1.5 text-xs font-semibold">
                  <Home className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
                  <span>{t.checkout.homeDelivery}</span>
                </span>
                <span className="mt-1 text-xs font-bold text-gold-300">
                  {selectedWilaya ? formatDzd(selectedWilaya.homePrice, lang) : "—"}
                </span>
              </button>

              <button
                type="button"
                disabled={!stopDeskAvailable}
                onClick={() => {
                  if (stopDeskAvailable) {
                    setDeliveryType("stopDesk");
                  }
                }}
                aria-pressed={deliveryType === "stopDesk"}
                className={`flex flex-col items-start rounded-xl border p-3 text-start transition ${
                  !stopDeskAvailable
                    ? "cursor-not-allowed border-gold-400/10 bg-obsidian-950/40 text-parchment-400/60"
                    : deliveryType === "stopDesk"
                      ? "border-crimson-500 bg-crimson-950/50 text-parchment-100"
                      : "border-gold-400/20 bg-obsidian-950/80 text-parchment-300 hover:border-gold-400/40"
                }`}
              >
                <span className="flex items-center gap-1.5 text-xs font-semibold">
                  <Store className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
                  <span>{t.checkout.stopDeskDelivery}</span>
                </span>
                <span className="mt-1 text-xs font-bold text-gold-300">
                  {selectedWilaya && selectedWilaya.stopDeskPrice !== null
                    ? formatDzd(selectedWilaya.stopDeskPrice, lang)
                    : "—"}
                </span>
              </button>
            </div>

            {selectedWilaya && !stopDeskAvailable && (
              <p className="mt-1.5 flex items-start gap-1.5 rounded-lg border border-gold-400/20 bg-obsidian-950/70 p-2 text-[11px] text-gold-300">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t.checkout.stopDeskUnavailable}</span>
              </p>
            )}
          </div>

          {/* Commune */}
          <div>
            <label
              htmlFor="customer-commune"
              className="mb-1 block text-xs font-medium text-parchment-200"
            >
              {t.checkout.communeLabel} *
            </label>
            <input
              id="customer-commune"
              name="commune"
              type="text"
              required
              value={commune}
              onChange={(e) => {
                setCommune(e.target.value);
                if (fieldErrors.commune) {
                  setFieldErrors((prev) => ({ ...prev, commune: "" }));
                }
              }}
              placeholder={t.checkout.communePlaceholder}
              aria-invalid={Boolean(fieldErrors.commune)}
              className="w-full rounded-lg border border-gold-400/20 bg-obsidian-950 px-3 py-2.5 text-sm text-parchment-100 placeholder:text-parchment-400 focus:border-gold-400 focus:outline-none"
            />
            {fieldErrors.commune && (
              <p className="mt-1 text-xs text-crimson-400">
                {resolveErrorMessage(fieldErrors.commune)}
              </p>
            )}
          </div>

          {/* Address */}
          <div>
            <label
              htmlFor="customer-address"
              className="mb-1 block text-xs font-medium text-parchment-200"
            >
              {deliveryType === "home"
                ? `${t.checkout.addressLabel} *`
                : t.checkout.addressOptionalStopDesk}
            </label>
            <input
              id="customer-address"
              name="address"
              type="text"
              autoComplete="street-address"
              required={deliveryType === "home"}
              value={address}
              onChange={(e) => {
                setAddress(e.target.value);
                if (fieldErrors.address) {
                  setFieldErrors((prev) => ({ ...prev, address: "" }));
                }
              }}
              placeholder={t.checkout.addressPlaceholder}
              aria-invalid={Boolean(fieldErrors.address)}
              className="w-full rounded-lg border border-gold-400/20 bg-obsidian-950 px-3 py-2.5 text-sm text-parchment-100 placeholder:text-parchment-400 focus:border-gold-400 focus:outline-none"
            />
            {fieldErrors.address && (
              <p className="mt-1 text-xs text-crimson-400">
                {resolveErrorMessage(fieldErrors.address)}
              </p>
            )}
          </div>
        </div>

        {/* Live Totals Summary */}
        <div className="space-y-2 rounded-xl border border-gold-400/20 bg-obsidian-950/90 p-4 text-sm">
          <div className="flex items-center justify-between text-parchment-300">
            <span>{t.checkout.booksSubtotal}</span>
            <span>{formatDzd(booksSubtotal, lang)}</span>
          </div>

          <div className="flex items-center justify-between text-parchment-300">
            <span className="inline-flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5 text-gold-400" aria-hidden="true" />
              <span>{t.checkout.deliveryFee}</span>
            </span>
            <span>
              {totalItems > 0 && selectedWilaya ? formatDzd(deliveryFee, lang) : "—"}
            </span>
          </div>

          <div className="gold-divider my-2 h-px w-full opacity-50" />

          <div className="flex items-center justify-between text-base font-bold text-gold-300">
            <span>{t.checkout.total}</span>
            <span>{formatDzd(grandTotal, lang)}</span>
          </div>

          <p className="flex items-center gap-1.5 pt-1 text-[11px] text-parchment-400">
            <CheckCircle2 className="text-success-accent h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t.checkout.codNotice}</span>
          </p>
        </div>

        {/* Global / Cart Error */}
        {(submitError || fieldErrors.items) && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-crimson-500/50 bg-crimson-950/70 p-3 text-xs text-parchment-100"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-crimson-400" aria-hidden="true" />
            <span>{submitError ?? resolveErrorMessage(fieldErrors.items)}</span>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting || cart.length === 0}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-crimson-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-crimson-500 disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>{t.checkout.submitting}</span>
            </>
          ) : (
            <span>
              {t.checkout.submitOrder}
              {totalItems > 0 ? ` · ${formatDzd(grandTotal, lang)}` : ""}
            </span>
          )}
        </button>
      </form>

      {/* Pre-Confirmation Halim / El Mutamarid Upsell Modal */}
      <HalimUpsellModal
        lang={lang}
        isOpen={isUpsellOpen}
        onClose={() => setIsUpsellOpen(false)}
        halimCatalog={halimCatalog}
        cart={cart}
        booksSubtotalDzd={booksSubtotal}
        deliveryFeeDzd={deliveryFee}
        grandTotalDzd={grandTotal}
        isSubmitting={isSubmitting}
        submitError={submitError}
        onAddBook={onAddToCart}
        onUpdateQty={onUpdateQty}
        onConfirmOrder={submitOrderToApi}
      />
    </aside>
  );
}
