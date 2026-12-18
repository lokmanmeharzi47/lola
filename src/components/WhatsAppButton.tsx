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
      viewBox="0 0 16 16"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M13.601 2.326A7.85 7.85 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.9 7.9 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.9 7.9 0 0 0 13.6 2.326zM7.994 14.521a6.6 6.6 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.56 6.56 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592m3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.73.73 0 0 0-.529.247c-.182.198-.691.677-.691 1.654s.71 1.916.81 2.049c.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232" />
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
      className="no-print group fixed end-4 bottom-4 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/40 ring-2 ring-white/25 transition-all duration-200 hover:scale-105 hover:bg-[#1EBE5D] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian-950 sm:end-5 sm:bottom-5 sm:h-14 sm:w-14"
    >
      <span className="pointer-events-none absolute end-full me-2.5 hidden items-center gap-2 whitespace-nowrap rounded-full border border-gold-400/30 bg-obsidian-900/95 px-3.5 py-2 text-xs font-semibold text-parchment-100 opacity-0 shadow-lg backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 sm:inline-flex">
        <span>{t.whatsapp.shortLabel}</span>
        <span className="text-gold-300" dir="ltr">
          {WHATSAPP_DISPLAY_PHONE}
        </span>
      </span>

      <WhatsAppIcon className="h-6 w-6 sm:h-7 sm:w-7" />
    </a>
  );
}
