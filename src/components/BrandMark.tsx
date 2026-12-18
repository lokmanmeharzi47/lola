"use client";

import type { Language } from "@/lib/types";

interface BrandMarkProps {
  lang: Language;
  compact?: boolean;
}

export function BrandMark({ lang, compact = false }: BrandMarkProps) {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold-400/40 bg-obsidian-900"
        aria-hidden="true"
      >
        {/* Golden Quill Emblem inspired by IMG_4234 artwork */}
        <svg
          viewBox="0 0 36 36"
          className="h-6 w-6"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M27.5 6.5C20.5 7.2 14.5 12.2 11.4 19.6L9 28.5L17.6 25.4C24.2 21.8 28.2 14.5 27.5 6.5Z"
            fill="url(#quillGold)"
            fillOpacity="0.92"
          />
          <path
            d="M25.5 8.5C19.5 14.2 14.5 20.5 8.5 29.2"
            stroke="#5C0D1B"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M15.8 14.2L12.5 15.6M20.2 11.4L17.4 12.8M22 17.5L18.4 18.6"
            stroke="#110C13"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <circle cx="8.5" cy="29.5" r="1.4" fill="#E11D48" />
          <defs>
            <linearGradient
              id="quillGold"
              x1="9"
              y1="28.5"
              x2="27.5"
              y2="6.5"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#A67C32" />
              <stop offset="0.55" stopColor="#E4C078" />
              <stop offset="1" stopColor="#FAECCC" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="flex flex-col leading-tight">
        <span className="font-display text-lg font-bold tracking-wide text-gold-300 sm:text-xl">
          {lang === "ar" ? "مكتبة لولا" : "Loladz Library"}
        </span>
        {!compact && (
          <span className="text-[11px] font-medium tracking-[0.14em] text-parchment-300 uppercase">
            {lang === "ar" ? "Loladz Library" : "مكتبة لولا"}
          </span>
        )}
      </div>
    </div>
  );
}
