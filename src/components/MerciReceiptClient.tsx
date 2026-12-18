"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Feather,
  MapPin,
  Phone,
  Printer,
  ShoppingBag,
  User,
} from "lucide-react";
import {
  LANGUAGE_STORAGE_KEY,
  LAST_ORDER_SESSION_KEY,
} from "@/lib/cart";
import {
  DEFAULT_LANGUAGE,
  formatDzd,
  getDictionary,
  isSupportedLanguage,
  LANGUAGE_META,
  SUPPORTED_LANGUAGES,
} from "@/lib/i18n";
import {
  applyResolvedThemeToDocument,
  DEFAULT_THEME_PREFERENCE,
  getSystemTheme,
  loadThemePreferenceFromStorage,
  resolveTheme,
  saveThemePreferenceToStorage,
  subscribeToSystemTheme,
} from "@/lib/theme";
import type {
  Language,
  OrderReceipt,
  ResolvedTheme,
  ThemePreference,
} from "@/lib/types";
import { BrandMark } from "./BrandMark";
import { ThemeToggle } from "./ThemeToggle";
import { WhatsAppFloatingButton } from "./WhatsAppButton";

export function MerciReceiptClient() {
  const [lang, setLang] = useState<Language>(DEFAULT_LANGUAGE);
  const [themePreference, setThemePreference] = useState<ThemePreference>(
    DEFAULT_THEME_PREFERENCE
  );
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>("dark");
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);
  const [loaded, setLoaded] = useState(false);

  const resolvedTheme = resolveTheme(themePreference, systemTheme);

  useEffect(() => {
    let resolvedLang: Language = DEFAULT_LANGUAGE;

    try {
      const storedLang = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (isSupportedLanguage(storedLang)) {
        resolvedLang = storedLang;
      }
    } catch {
      // Ignore storage errors
    }

    try {
      const raw = window.sessionStorage.getItem(LAST_ORDER_SESSION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as OrderReceipt;
        if (parsed && parsed.orderId && Array.isArray(parsed.items)) {
          setReceipt(parsed);
          if (isSupportedLanguage(parsed.language)) {
            resolvedLang = parsed.language;
          }
        }
      }
    } catch {
      // Ignore parse/storage errors
    }

    setSystemTheme(getSystemTheme());
    setThemePreference(loadThemePreferenceFromStorage());
    setLang(resolvedLang);
    setLoaded(true);

    return subscribeToSystemTheme((nextSystemTheme) => {
      setSystemTheme(nextSystemTheme);
    });
  }, []);

  useEffect(() => {
    if (!loaded) return;
    applyResolvedThemeToDocument(resolvedTheme, themePreference);
    saveThemePreferenceToStorage(themePreference);
  }, [resolvedTheme, themePreference, loaded]);

  useEffect(() => {
    const meta = LANGUAGE_META[lang];
    document.documentElement.lang = meta.code;
    document.documentElement.dir = meta.dir;
    if (loaded) {
      try {
        window.localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
      } catch {
        // Ignore storage errors
      }
    }
  }, [lang, loaded]);

  const t = getDictionary(lang);
  const isRtl = LANGUAGE_META[lang].dir === "rtl";
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const formattedDate = receipt
    ? new Intl.DateTimeFormat(LANGUAGE_META[lang].locale, {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(receipt.createdAt))
    : "";

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Minimal Header */}
      <header className="no-print border-b border-gold-400/15 bg-obsidian-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-2.5 py-2 sm:gap-4 sm:px-6 sm:py-3.5">
          <Link href="/" className="min-w-0 shrink rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400">
            <BrandMark lang={lang} responsiveCompact />
          </Link>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <ThemeToggle
              lang={lang}
              preference={themePreference}
              onChange={setThemePreference}
            />

            <div
              role="group"
              aria-label={t.nav.languageLabel}
              className="inline-flex items-center rounded-full border border-gold-400/20 bg-obsidian-900 p-0.5"
            >
              {SUPPORTED_LANGUAGES.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  aria-pressed={lang === code}
                  className={`inline-flex h-6 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold leading-none transition sm:h-7 sm:px-2.5 sm:text-xs ${
                    lang === code
                      ? "bg-gold-400 text-obsidian-950"
                      : "text-parchment-300 hover:text-gold-300"
                  }`}
                >
                  {LANGUAGE_META[code].shortLabel}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-12 sm:px-6">
        {!loaded ? (
          <div className="gothic-card rounded-3xl p-10 text-center text-sm text-parchment-300">
            …
          </div>
        ) : !receipt ? (
          <div className="gothic-card rounded-3xl p-8 text-center sm:p-12">
            <ShoppingBag
              className="mx-auto h-12 w-12 text-gold-400/60"
              aria-hidden="true"
            />
            <h1 className="mt-4 font-display text-2xl font-bold text-gold-200 sm:text-3xl">
              {t.merci.noOrderTitle}
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-parchment-300">
              {t.merci.noOrderSubtitle}
            </p>
            <Link
              href="/"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-crimson-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-crimson-500"
            >
              <BackIcon className="h-4 w-4" aria-hidden="true" />
              <span>{t.merci.backToStore}</span>
            </Link>
          </div>
        ) : (
          <article className="gothic-card overflow-hidden rounded-3xl border-gold-400/30 p-6 sm:p-10">
            {/* Confirmation Banner */}
            <div className="text-center">
              <div className="badge-available mx-auto flex h-14 w-14 items-center justify-center rounded-full border">
                <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
              </div>

              <p className="text-success-accent mt-4 text-xs font-semibold tracking-[0.18em] uppercase">
                {t.merci.eyebrow}
              </p>
              <h1 className="mt-2 font-display text-2xl font-bold text-gold-200 sm:text-3xl">
                {t.merci.title}
              </h1>
              <p className="mx-auto mt-2 max-w-xl text-sm text-parchment-300">
                {t.merci.subtitle}
              </p>
            </div>

            {/* Order Meta Strip */}
            <div className="mt-8 grid grid-cols-1 gap-3 rounded-2xl border border-gold-400/20 bg-obsidian-950/85 p-4 sm:grid-cols-2">
              <div>
                <span className="block text-[11px] font-medium tracking-wider text-parchment-400 uppercase">
                  {t.merci.orderRef}
                </span>
                <span
                  className="mt-0.5 block font-mono text-base font-bold text-gold-300"
                  dir="ltr"
                >
                  {receipt.orderId}
                </span>
              </div>
              <div className="sm:text-end">
                <span className="block text-[11px] font-medium tracking-wider text-parchment-400 uppercase">
                  {t.merci.orderDate}
                </span>
                <span className="mt-0.5 block text-sm font-medium text-parchment-200">
                  {formattedDate}
                </span>
              </div>
            </div>

            {/* Customer Details */}
            <div className="mt-6 rounded-2xl border border-gold-400/15 bg-obsidian-950/60 p-5">
              <h2 className="font-display text-base font-bold text-gold-300">
                {t.merci.customerInfo}
              </h2>

              <dl className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                <div className="flex items-start gap-2.5">
                  <User className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-parchment-400">{t.checkout.fullNameLabel}</dt>
                    <dd className="font-semibold text-parchment-100">{receipt.customerName}</dd>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-parchment-400">{t.checkout.phoneLabel}</dt>
                    <dd className="font-semibold text-parchment-100" dir="ltr">
                      {receipt.phone}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 sm:col-span-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-parchment-400">{t.checkout.deliveryMethodLabel}</dt>
                    <dd className="font-semibold text-parchment-100">
                      {receipt.deliveryType === "home"
                        ? t.checkout.homeDelivery
                        : t.checkout.stopDeskDelivery}{" "}
                      — {receipt.wilayaCode} {receipt.wilayaName[lang]}, {receipt.commune}
                      {receipt.address ? ` (${receipt.address})` : ""}
                    </dd>
                  </div>
                </div>
              </dl>

              {receipt.authorSignature && (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-gold-400/25 bg-obsidian-900/90 px-3.5 py-2.5 text-xs text-gold-200">
                  <Feather className="h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
                  <span>
                    {t.merci.signatureIncluded}
                    {receipt.dedicationName
                      ? ` — ${t.merci.dedicationTo}: «${receipt.dedicationName}»`
                      : ""}
                  </span>
                </div>
              )}
            </div>

            {/* Ordered Items */}
            <div className="mt-6">
              <h2 className="font-display text-base font-bold text-gold-300">
                {t.merci.itemsTitle}
              </h2>

              <ul className="mt-3 divide-y divide-gold-400/10 rounded-2xl border border-gold-400/15 bg-obsidian-950/60">
                {receipt.items.map((item) => (
                  <li
                    key={item.bookId}
                    className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-parchment-100">
                        {item.title[lang]}
                      </p>
                      <p className="text-xs text-parchment-400">
                        {formatDzd(item.unitPriceDzd, lang)} × {item.quantity}
                      </p>
                    </div>
                    <p className="font-bold text-gold-300">
                      {formatDzd(item.lineTotalDzd, lang)}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Totals */}
            <div className="mt-6 space-y-2 rounded-2xl border border-gold-400/25 bg-obsidian-950/90 p-5 text-sm">
              <div className="flex justify-between text-parchment-300">
                <span>{t.checkout.booksSubtotal}</span>
                <span>{formatDzd(receipt.booksSubtotalDzd, lang)}</span>
              </div>

              {receipt.authorSignature && (
                <div className="flex justify-between text-parchment-300">
                  <span>{t.checkout.signatureFee}</span>
                  <span className="text-success-accent font-semibold">
                    {t.checkout.free}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-parchment-300">
                <span>{t.checkout.deliveryFee}</span>
                <span>{formatDzd(receipt.deliveryFeeDzd, lang)}</span>
              </div>

              <div className="gold-divider my-2 h-px w-full opacity-50" />

              <div className="flex justify-between text-lg font-bold text-gold-300">
                <span>{t.checkout.total}</span>
                <span>{formatDzd(receipt.totalDzd, lang)}</span>
              </div>

              <p className="pt-1 text-xs text-parchment-400">
                {t.merci.paymentMethod}
              </p>
            </div>

            {/* Actions */}
            <div className="no-print mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-gold-400/35 bg-obsidian-900 px-5 py-3 text-sm font-semibold text-gold-200 transition hover:border-gold-300 hover:bg-obsidian-800"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>{t.merci.printReceipt}</span>
              </button>

              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-crimson-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-crimson-500"
              >
                <BackIcon className="h-4 w-4" aria-hidden="true" />
                <span>{t.merci.backToStore}</span>
              </Link>
            </div>
          </article>
        )}
      </main>
      <WhatsAppFloatingButton lang={lang} />
    </div>
  );
}
