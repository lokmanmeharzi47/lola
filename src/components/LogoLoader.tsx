"use client";

import { useEffect, useState } from "react";
import { DEFAULT_LANGUAGE, getDictionary } from "@/lib/i18n";
import type { Language } from "@/lib/types";

interface LogoLoaderProps {
  lang?: Language;
  fullScreen?: boolean;
  fadingOut?: boolean;
}

export function LogoLoader({
  lang = DEFAULT_LANGUAGE,
  fullScreen = true,
  fadingOut = false,
}: LogoLoaderProps) {
  const t = getDictionary(lang);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={t.brand.loading}
      data-testid="brand-logo-loader"
      className={`flex flex-col items-center justify-center bg-obsidian-950 transition-opacity duration-350 ease-out ${
        fullScreen ? "fixed inset-0 z-50" : "min-h-[60dvh] w-full py-20"
      } ${fadingOut ? "pointer-events-none opacity-0" : "opacity-100"}`}
    >
      <div className="flex flex-col items-center">
        {/* Animated Seal + Golden Quill Emblem */}
        <div className="relative flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28">
          <svg
            viewBox="0 0 112 112"
            className="h-full w-full"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            {/* Outer static hairline ring */}
            <circle
              cx="56"
              cy="56"
              r="50"
              stroke="var(--gold-400)"
              strokeOpacity="0.22"
              strokeWidth="1.25"
            />

            {/* Inner delicate ring */}
            <circle
              cx="56"
              cy="56"
              r="43"
              stroke="var(--gold-400)"
              strokeOpacity="0.14"
              strokeWidth="1"
              strokeDasharray="2 5"
            />

            {/* Smooth orbiting crimson-gold arc */}
            <g className="loladz-loader-ring">
              <circle
                cx="56"
                cy="56"
                r="50"
                stroke="url(#loladzArcGrad)"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeDasharray="88 228"
              />
              <circle cx="56" cy="6" r="2.6" fill="var(--crimson-500)" />
            </g>

            {/* Central Golden Quill Mark */}
            <g className="loladz-loader-quill">
              <path
                d="M73.5 31C59.4 32.5 47.4 42.5 41.2 57.3L36.2 75.2L53.6 69C66.8 61.8 74.9 47.1 73.5 31Z"
                fill="url(#loladzQuillGrad)"
              />
              <path
                d="M69.5 35C57.4 46.5 47.4 59.1 35.3 76.6"
                stroke="#5C0D1B"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M50 46.5L43.4 49.3M58.8 40.9L53.2 43.7M62.4 53.1L55.2 55.3"
                stroke="var(--surface-950)"
                strokeOpacity="0.55"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
              <circle cx="35.3" cy="77.2" r="2.6" fill="var(--crimson-500)" />
            </g>

            <defs>
              <linearGradient
                id="loladzArcGrad"
                x1="14"
                y1="14"
                x2="98"
                y2="98"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#E11D48" />
                <stop offset="0.55" stopColor="#E4C078" />
                <stop offset="1" stopColor="#E4C078" stopOpacity="0" />
              </linearGradient>
              <linearGradient
                id="loladzQuillGrad"
                x1="36"
                y1="75"
                x2="73.5"
                y2="31"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#8A6220" />
                <stop offset="0.55" stopColor="#E4C078" />
                <stop offset="1" stopColor="#FAECCC" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Brand Wordmark */}
        <div className="mt-5 flex flex-col items-center text-center select-none">
          <span
            className="text-2xl font-bold tracking-wide text-gold-300 sm:text-3xl"
            style={{ fontFamily: "var(--font-arabic-display)" }}
            lang="ar"
            dir="rtl"
          >
            مكتبة لولا
          </span>

          {/* Fine Crimson-Gold Diamond Divider */}
          <div className="my-2 flex items-center gap-2.5" aria-hidden="true">
            <span className="h-px w-10 bg-gold-400/45" />
            <span className="h-1.5 w-1.5 rotate-45 bg-crimson-500" />
            <span className="h-px w-10 bg-gold-400/45" />
          </div>

          <span
            className="text-xs font-semibold tracking-[0.26em] text-parchment-200 uppercase sm:text-[13px]"
            style={{ fontFamily: "var(--font-latin-display)" }}
            dir="ltr"
          >
            LOLADZ LIBRARY
          </span>
        </div>

        {/* Minimalist Sweeping Progress Track */}
        <div
          aria-hidden="true"
          className="mt-6 h-[2px] w-36 overflow-hidden rounded-full bg-gold-400/20"
        >
          <div className="loladz-loader-bar h-full w-14 rounded-full bg-gradient-to-r from-transparent via-crimson-500 to-gold-400" />
        </div>

        <span className="sr-only">{t.brand.loading}</span>
      </div>
    </div>
  );
}

interface BrandSplashLoaderProps {
  lang: Language;
  /** Minimum display time in ms before fading out cleanly */
  minDurationMs?: number;
}

export function BrandSplashLoader({
  lang,
  minDurationMs = 650,
}: BrandSplashLoaderProps) {
  const [visible, setVisible] = useState(true);
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const holdMs = prefersReducedMotion ? 120 : minDurationMs;
    const fadeMs = prefersReducedMotion ? 120 : 350;

    let unmountTimer: ReturnType<typeof setTimeout> | null = null;
    let fadeTimer: ReturnType<typeof setTimeout> | null = null;

    const startDismiss = () => {
      fadeTimer = setTimeout(() => {
        setFadingOut(true);
        unmountTimer = setTimeout(() => {
          setVisible(false);
        }, fadeMs);
      }, holdMs);
    };

    if (typeof document !== "undefined" && document.readyState === "complete") {
      startDismiss();
    } else if (typeof window !== "undefined") {
      const onLoad = () => startDismiss();
      window.addEventListener("load", onLoad, { once: true });
      // Hard upper cap so slow third-party resources never trap the splash screen
      const safetyCap = setTimeout(() => {
        window.removeEventListener("load", onLoad);
        startDismiss();
      }, 1100);

      return () => {
        window.removeEventListener("load", onLoad);
        clearTimeout(safetyCap);
        if (fadeTimer) clearTimeout(fadeTimer);
        if (unmountTimer) clearTimeout(unmountTimer);
      };
    }

    return () => {
      if (fadeTimer) clearTimeout(fadeTimer);
      if (unmountTimer) clearTimeout(unmountTimer);
    };
  }, [minDurationMs]);

  if (!visible) {
    return null;
  }

  return <LogoLoader lang={lang} fullScreen fadingOut={fadingOut} />;
}
