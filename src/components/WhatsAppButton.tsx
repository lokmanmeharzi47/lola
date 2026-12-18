"use client";

import { getDictionary } from "@/lib/i18n";
import type { Language } from "@/lib/types";

export const WHATSAPP_RAW_PHONE = "0561167142";
export const WHATSAPP_DISPLAY_PHONE = "0561 16 71 42";
export const WHATSAPP_HREF = "https://wa.me/213561167142";

interface WhatsAppIconProps {
  className?: string;
}

export function WhatsAppIcon({ className = "h-6 w-6" }: WhatsAppIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12.031 2C6.504 2 2.008 6.494 2.006 12.02c0 1.766.462 3.49 1.339 5.01L1.92 22.23l5.324-1.396a9.97 9.97 0 0 0 4.783 1.219h.004c5.525 0 10.022-4.496 10.024-10.024A9.96 9.96 0 0 0 19.12 4.94 9.96 9.96 0 0 0 12.03 2Zm0 1.692c4.595 0 8.332 3.738 8.33 8.333-.002 4.595-3.739 8.331-8.331 8.331h-.003a8.3 8.3 0 0 1-4.236-1.158l-.304-.18-3.16.828.843-3.08-.198-.315a8.27 8.27 0 0 1-1.273-4.428c.002-4.595 3.74-8.331 8.332-8.331Zm-2.55 3.816c-.196 0-.514.074-.783.368-.27.295-1.028 1.005-1.028 2.452 0 1.446 1.053 2.844 1.2 3.04.147.196 2.032 3.255 5.017 4.432 2.482.978 2.987.783 3.525.734.539-.049 1.738-.71 1.983-1.396.245-.686.245-1.274.172-1.397-.074-.123-.27-.196-.564-.343s-1.738-.858-2.008-.956c-.27-.098-.465-.147-.661.147-.196.294-.759.956-.93 1.152-.172.196-.343.22-.637.074-.294-.147-1.241-.458-2.364-1.46-.874-.78-1.464-1.743-1.635-2.037-.172-.294-.018-.453.129-.6.132-.132.294-.343.441-.515.147-.172.196-.294.294-.49.098-.196.049-.368-.024-.515-.074-.147-.644-1.601-.905-2.183-.232-.517-.47-.455-.661-.464-.171-.008-.368-.01-.564-.01Z" />
    </svg>
  );
}

interface WhatsAppFloatingButtonProps {
  lang: Language;
}

export function WhatsAppFloatingButton({ lang }: WhatsAppFloatingButtonProps) {
  const t = getDictionary(lang);

  return (
    <a
      href={WHATSAPP_HREF}
      target="_blank"
      rel="noopener noreferrer"
      data-testid="whatsapp-floating-button"
      aria-label={`${t.whatsapp.label} (${WHATSAPP_RAW_PHONE})`}
      title={`${t.whatsapp.label} · ${WHATSAPP_DISPLAY_PHONE}`}
      className="no-print group fixed end-5 bottom-5 z-40 inline-flex h-13 w-13 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/40 ring-2 ring-white/25 transition-all duration-200 hover:scale-105 hover:bg-[#1EBE5D] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian-950 sm:h-14 sm:w-14"
    >
      <span className="pointer-events-none absolute end-full me-2.5 hidden items-center gap-2 whitespace-nowrap rounded-full border border-gold-400/30 bg-obsidian-900/95 px-3.5 py-2 text-xs font-semibold text-parchment-100 opacity-0 shadow-lg backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 sm:inline-flex">
        <span>{t.whatsapp.shortLabel}</span>
        <span className="text-gold-300" dir="ltr">
          {WHATSAPP_DISPLAY_PHONE}
        </span>
      </span>

      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}
