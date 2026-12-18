import internationalDataRaw from "@/data/international-editions.json";
import type {
  AmazonMarketplace,
  BookFormatId,
  EditionLanguage,
  InternationalEdition,
  InternationalEditionsData,
  InternationalFormat,
} from "./types";

const internationalData = internationalDataRaw as InternationalEditionsData;

const ASIN_REGEX = /^[A-Z0-9]{10}$/;

const ALLOWED_DOMAINS = new Set(
  internationalData.marketplaces.map((marketplace) => marketplace.domain)
);

export const EDITION_LANGUAGES: readonly EditionLanguage[] = ["fr", "en", "ar"] as const;

export const BOOK_FORMATS: readonly BookFormatId[] = [
  "kindle",
  "paperback",
  "hardcover",
] as const;

export function getInternationalData(): InternationalEditionsData {
  return internationalData;
}

export function getAmazonMarketplaces(): AmazonMarketplace[] {
  return internationalData.marketplaces;
}

export function getInternationalEdition(lang: EditionLanguage): InternationalEdition {
  return internationalData.editions[lang];
}

export function getInternationalFormat(
  lang: EditionLanguage,
  formatId: BookFormatId
): InternationalFormat {
  return internationalData.editions[lang].formats[formatId];
}

export function buildAmazonProductUrl(domain: string, asin: string): string {
  const cleanDomain = domain.trim().toLowerCase();
  const cleanAsin = asin.trim().toUpperCase();

  if (!ALLOWED_DOMAINS.has(cleanDomain)) {
    throw new Error(`Unsupported Amazon domain: ${domain}`);
  }
  if (!ASIN_REGEX.test(cleanAsin)) {
    throw new Error(`Invalid Amazon ASIN: ${asin}`);
  }

  return `https://www.${cleanDomain}/dp/${cleanAsin}`;
}

export function buildAmazonSearchUrl(domain: string, searchQuery: string): string {
  const cleanDomain = domain.trim().toLowerCase();
  const cleanQuery = searchQuery.trim();

  if (!ALLOWED_DOMAINS.has(cleanDomain)) {
    throw new Error(`Unsupported Amazon domain: ${domain}`);
  }
  if (!cleanQuery) {
    throw new Error("Search query must not be empty");
  }

  return `https://www.${cleanDomain}/s?k=${encodeURIComponent(cleanQuery)}`;
}

export function isFormatPurchasable(format: InternationalFormat): boolean {
  return Boolean(
    format.supported && format.available && (format.asin || format.searchQuery)
  );
}

export function resolveMarketplaceDomain(
  marketplace: AmazonMarketplace,
  formatId: BookFormatId
): string {
  const override = marketplace.formatDomains?.[formatId];
  return override ? override.trim().toLowerCase() : marketplace.domain;
}

export function resolveFormatMarketplaceUrl(
  format: InternationalFormat,
  domain: string
): string | null {
  if (!isFormatPurchasable(format)) {
    return null;
  }
  if (format.asin) {
    return buildAmazonProductUrl(domain, format.asin);
  }
  if (format.searchQuery) {
    return buildAmazonSearchUrl(domain, format.searchQuery);
  }
  return null;
}

export function getFormatAmazonUrl(
  lang: EditionLanguage,
  formatId: BookFormatId,
  countryCode: string
): string | null {
  const format = getInternationalFormat(lang, formatId);
  if (!isFormatPurchasable(format)) {
    return null;
  }

  const marketplace = internationalData.marketplaces.find(
    (entry) => entry.code.toUpperCase() === countryCode.trim().toUpperCase()
  );
  if (!marketplace) {
    return null;
  }

  const domain = resolveMarketplaceDomain(marketplace, formatId);
  return resolveFormatMarketplaceUrl(format, domain);
}

export function getAllAmazonUrlsForFormat(
  lang: EditionLanguage,
  formatId: BookFormatId
): Array<{ marketplace: AmazonMarketplace; resolvedDomain: string; url: string }> {
  const format = getInternationalFormat(lang, formatId);
  if (!isFormatPurchasable(format)) {
    return [];
  }

  return internationalData.marketplaces.map((marketplace) => {
    const resolvedDomain = resolveMarketplaceDomain(marketplace, formatId);
    return {
      marketplace,
      resolvedDomain,
      url: resolveFormatMarketplaceUrl(format, resolvedDomain)!,
    };
  });
}
