"use client";

interface CountryFlagProps {
  code: string;
  className?: string;
}

/**
 * Crisp inline SVG flags for all 14 Amazon marketplaces.
 * Avoids Windows/Chrome emoji font fallback where country flags render as "US", "FR", "GB" text.
 */
export function CountryFlag({
  code,
  className = "h-5 w-7 rounded-[3px] object-cover",
}: CountryFlagProps) {
  switch (code.toUpperCase()) {
    case "US":
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="28" height="20" fill="#B22234" />
          <path
            d="M0 2.3h28M0 5.4h28M0 8.5h28M0 11.6h28M0 14.7h28M0 17.8h28"
            stroke="#FFFFFF"
            strokeWidth="1.55"
          />
          <rect width="12" height="10.8" fill="#3C3B6E" />
          <g fill="#FFFFFF">
            <circle cx="2.2" cy="2" r="0.65" />
            <circle cx="4.8" cy="2" r="0.65" />
            <circle cx="7.4" cy="2" r="0.65" />
            <circle cx="10" cy="2" r="0.65" />
            <circle cx="3.5" cy="4.1" r="0.65" />
            <circle cx="6.1" cy="4.1" r="0.65" />
            <circle cx="8.7" cy="4.1" r="0.65" />
            <circle cx="2.2" cy="6.2" r="0.65" />
            <circle cx="4.8" cy="6.2" r="0.65" />
            <circle cx="7.4" cy="6.2" r="0.65" />
            <circle cx="10" cy="6.2" r="0.65" />
            <circle cx="3.5" cy="8.3" r="0.65" />
            <circle cx="6.1" cy="8.3" r="0.65" />
            <circle cx="8.7" cy="8.3" r="0.65" />
          </g>
        </svg>
      );

    case "UK":
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="28" height="20" fill="#012169" />
          <path d="M0 0L28 20M28 0L0 20" stroke="#FFFFFF" strokeWidth="4" />
          <path d="M0 0L28 20M28 0L0 20" stroke="#C8102E" strokeWidth="1.8" />
          <path d="M14 0V20M0 10H28" stroke="#FFFFFF" strokeWidth="5.8" />
          <path d="M14 0V20M0 10H28" stroke="#C8102E" strokeWidth="3.2" />
        </svg>
      );

    case "FR":
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="9.34" height="20" x="0" fill="#002395" />
          <rect width="9.34" height="20" x="9.33" fill="#FFFFFF" />
          <rect width="9.34" height="20" x="18.66" fill="#ED2939" />
        </svg>
      );

    case "DE":
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="28" height="6.67" y="0" fill="#000000" />
          <rect width="28" height="6.67" y="6.67" fill="#DD0000" />
          <rect width="28" height="6.67" y="13.33" fill="#FFCE00" />
        </svg>
      );

    case "ES":
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="28" height="5" y="0" fill="#AA151B" />
          <rect width="28" height="10" y="5" fill="#F1BF00" />
          <rect width="28" height="5" y="15" fill="#AA151B" />
          <rect x="6.5" y="7.4" width="3.2" height="5.2" rx="1" fill="#AA151B" />
          <rect x="7.4" y="8.3" width="1.4" height="2.4" fill="#F1BF00" />
        </svg>
      );

    case "IT":
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="9.34" height="20" x="0" fill="#009246" />
          <rect width="9.34" height="20" x="9.33" fill="#FFFFFF" />
          <rect width="9.34" height="20" x="18.66" fill="#CE2B37" />
        </svg>
      );

    case "CA":
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="28" height="20" fill="#FFFFFF" />
          <rect width="7" height="20" x="0" fill="#D80621" />
          <rect width="7" height="20" x="21" fill="#D80621" />
          <path
            d="M14 4.2L15.1 7.6L17.4 6.7L16.5 9.2L18.8 9.8L16.6 11.4L17.1 13.1L14.5 12.6V15.8H13.5V12.6L10.9 13.1L11.4 11.4L9.2 9.8L11.5 9.2L10.6 6.7L12.9 7.6L14 4.2Z"
            fill="#D80621"
          />
        </svg>
      );

    case "BE":
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="9.34" height="20" x="0" fill="#000000" />
          <rect width="9.34" height="20" x="9.33" fill="#FDDA24" />
          <rect width="9.34" height="20" x="18.66" fill="#EF3340" />
        </svg>
      );

    case "NL":
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="28" height="6.67" y="0" fill="#AE1C28" />
          <rect width="28" height="6.67" y="6.67" fill="#FFFFFF" />
          <rect width="28" height="6.67" y="13.33" fill="#21468B" />
        </svg>
      );

    case "PL":
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="28" height="10" y="0" fill="#FFFFFF" />
          <rect width="28" height="10" y="10" fill="#DC143C" />
        </svg>
      );

    case "SE":
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="28" height="20" fill="#006AA7" />
          <rect width="4" height="20" x="8" fill="#FECC00" />
          <rect width="28" height="4" y="8" fill="#FECC00" />
        </svg>
      );

    case "IE":
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="9.34" height="20" x="0" fill="#169B62" />
          <rect width="9.34" height="20" x="9.33" fill="#FFFFFF" />
          <rect width="9.34" height="20" x="18.66" fill="#FF883E" />
        </svg>
      );

    case "JP":
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="28" height="20" fill="#FFFFFF" />
          <circle cx="14" cy="10" r="5.5" fill="#BC002D" />
        </svg>
      );

    case "AU":
      return (
        <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
          <rect width="28" height="20" fill="#00008B" />
          <g clipPath="url(#au-canton)">
            <defs>
              <clipPath id="au-canton">
                <rect width="14" height="10" />
              </clipPath>
            </defs>
            <path d="M0 0L14 10M14 0L0 10" stroke="#FFFFFF" strokeWidth="2.2" />
            <path d="M0 0L14 10M14 0L0 10" stroke="#FF0000" strokeWidth="1" />
            <path d="M7 0V10M0 5H14" stroke="#FFFFFF" strokeWidth="3.2" />
            <path d="M7 0V10M0 5H14" stroke="#FF0000" strokeWidth="1.7" />
          </g>
          <g fill="#FFFFFF">
            <circle cx="7" cy="15" r="1.4" />
            <circle cx="21" cy="5.2" r="0.95" />
            <circle cx="23.5" cy="9.2" r="0.85" />
            <circle cx="18.6" cy="9.8" r="0.85" />
            <circle cx="21" cy="15.2" r="1" />
            <circle cx="22.4" cy="12" r="0.55" />
          </g>
        </svg>
      );

    default:
      return null;
  }
}
