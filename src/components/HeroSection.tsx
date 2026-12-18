"use client";

import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";
import {
  readBrowserHeroEnvironment,
  shouldLoadAnimatedHero,
  type HeroMediaEnvironment,
} from "@/lib/connection";
import { getDictionary } from "@/lib/i18n";
import type { Language, ResolvedTheme } from "@/lib/types";

interface HeroSectionProps {
  lang: Language;
  resolvedTheme?: ResolvedTheme;
  /** Optional override primarily useful for deterministic unit testing */
  environmentOverride?: HeroMediaEnvironment;
}

export function HeroSection({
  lang,
  resolvedTheme = "dark",
  environmentOverride,
}: HeroSectionProps) {
  const t = getDictionary(lang);

  // Start false so SSR & initial paint render ONLY the instant static <picture> (zero CLS, instant LCP)
  const [allowVideo, setAllowVideo] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [isConstrainedMode, setIsConstrainedMode] = useState(false);

  // Reset video fade/error state whenever dark/light variant changes
  useEffect(() => {
    setVideoReady(false);
    setVideoFailed(false);
  }, [resolvedTheme]);

  useEffect(() => {
    const evaluate = () => {
      const env = environmentOverride ?? readBrowserHeroEnvironment();
      const canAnimate = shouldLoadAnimatedHero(env);
      setAllowVideo(canAnimate);
      setIsConstrainedMode(!canAnimate);
      if (!canAnimate) {
        setVideoReady(false);
      }
    };

    evaluate();

    if (environmentOverride || typeof window === "undefined") {
      return;
    }

    const mediaQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;

    const handleMotionChange = () => evaluate();
    mediaQuery?.addEventListener?.("change", handleMotionChange);

    const navConnection = (
      navigator as Navigator & {
        connection?: EventTarget;
      }
    ).connection;
    navConnection?.addEventListener?.("change", handleMotionChange);

    return () => {
      mediaQuery?.removeEventListener?.("change", handleMotionChange);
      navConnection?.removeEventListener?.("change", handleMotionChange);
    };
  }, [environmentOverride]);

  const shouldRenderVideo = allowVideo && !videoFailed;
  const mediaPrefix = `/assets/hero/hero-${resolvedTheme}`;

  return (
    <section id="top" className="relative overflow-hidden">
      {/* Accessible SEO heading without adding visual clutter below the artwork */}
      <h1 className="sr-only">{t.hero.headline}</h1>

      {/* Direct, borderless, shadowless hero media — blends seamlessly into Dark (#000) & Light (#FFF) */}
      <div className="mx-auto max-w-6xl">
        <div className="relative aspect-[1672/941] w-full overflow-hidden">
          {/* Immediate Static Responsive <picture> for instant LCP */}
          <picture className="block h-full w-full">
            <source
              type="image/avif"
              srcSet={`${mediaPrefix}-480.avif 480w, ${mediaPrefix}-960.avif 960w, ${mediaPrefix}-1440.avif 1440w`}
              sizes="(max-width: 640px) 100vw, (max-width: 1200px) 100vw, 1152px"
            />
            <source
              type="image/webp"
              srcSet={`${mediaPrefix}-480.webp 480w, ${mediaPrefix}-960.webp 960w, ${mediaPrefix}-1440.webp 1440w`}
              sizes="(max-width: 640px) 100vw, (max-width: 1200px) 100vw, 1152px"
            />
            <img
              src={`${mediaPrefix}-960.jpg`}
              srcSet={`${mediaPrefix}-480.jpg 480w, ${mediaPrefix}-960.jpg 960w, ${mediaPrefix}-1440.jpg 1440w`}
              sizes="(max-width: 640px) 100vw, (max-width: 1200px) 100vw, 1152px"
              width={1440}
              height={810}
              alt={t.hero.imageAlt}
              fetchPriority="high"
              decoding="async"
              className="block h-full w-full object-cover"
            />
          </picture>

          {/* Lazily loaded animated video ONLY on fast connections without reduced motion */}
          {shouldRenderVideo && (
            <video
              key={resolvedTheme}
              data-testid="hero-animated-video"
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              aria-hidden="true"
              onCanPlay={() => setVideoReady(true)}
              onError={() => {
                setVideoFailed(true);
                setVideoReady(false);
              }}
              className={`pointer-events-none absolute inset-0 block h-full w-full object-cover transition-opacity duration-700 ease-out ${
                videoReady ? "opacity-100" : "opacity-0"
              }`}
            >
              <source src={`${mediaPrefix}.webm`} type="video/webm" />
              <source src={`${mediaPrefix}.mp4`} type="video/mp4" />
            </video>
          )}

          {/* Seamless edge feathering in Light Mode so the white hero blends cleanly into #ffffff */}
          {resolvedTheme === "light" && (
            <div
              aria-hidden="true"
              data-testid="hero-light-feather"
              className="hero-light-feather pointer-events-none absolute inset-0"
            />
          )}

          {/* Subtle connection-mode status badge when data-saver / slow network / reduced motion */}
          {isConstrainedMode && (
            <div
              data-testid="hero-static-mode-badge"
              className="absolute top-3 end-3 inline-flex items-center gap-1.5 rounded-full bg-obsidian-950/80 px-2.5 py-1 text-[11px] font-medium text-parchment-200 backdrop-blur-sm"
            >
              <WifiOff className="h-3 w-3 text-gold-400" aria-hidden="true" />
              <span>{t.hero.dataSaverBadge}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
