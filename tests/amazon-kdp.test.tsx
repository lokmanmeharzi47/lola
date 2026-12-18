import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { InternationalShowcase } from "@/components/InternationalShowcase";
import {
  BOOK_FORMATS,
  buildAmazonProductUrl,
  buildAmazonSearchUrl,
  EDITION_LANGUAGES,
  getAllAmazonUrlsForFormat,
  getAmazonMarketplaces,
  getFormatAmazonUrl,
  getInternationalData,
  getInternationalEdition,
} from "@/lib/amazon";
import type { BookFormatId, EditionLanguage } from "@/lib/types";

const EXPECTED_MARKETPLACES: ReadonlyArray<readonly [string, string]> = [
  ["US", "amazon.com"],
  ["UK", "amazon.co.uk"],
  ["FR", "amazon.fr"],
  ["DE", "amazon.de"],
  ["ES", "amazon.es"],
  ["IT", "amazon.it"],
  ["CA", "amazon.ca"],
  ["BE", "amazon.com.be"],
  ["NL", "amazon.nl"],
  ["PL", "amazon.pl"],
  ["SE", "amazon.se"],
  ["IE", "amazon.ie"],
  ["JP", "amazon.co.jp"],
  ["AU", "amazon.com.au"],
];

const EXPECTED_ASINS: Record<EditionLanguage, Record<BookFormatId, string | null>> = {
  fr: {
    kindle: "B0HWJVXRXN",
    paperback: "B0HW957WJ7",
    hardcover: "B0HV2W2TYK",
  },
  en: {
    kindle: null,
    paperback: "B0HWHH7SXF",
    hardcover: null,
  },
  ar: {
    kindle: "B0HTK7P4YL",
    paperback: null,
    hardcover: null,
  },
};

describe("Amazon KDP URL generation across 3 languages × 3 formats × 14 countries", () => {
  it("lists all 14 exact Amazon marketplaces and domains", () => {
    const marketplaces = getAmazonMarketplaces();
    expect(marketplaces).toHaveLength(14);
    expect(marketplaces.map((m) => [m.code, m.domain])).toEqual(
      EXPECTED_MARKETPLACES
    );
  });

  it("matches exact edition titles, bylines, and USD prices across FR, EN (all 3 formats), and AR", () => {
    const fr = getInternationalEdition("fr");
    expect(fr.editionTitle).toBe("La Mariée de la Casbah");
    expect(fr.authorByline).toBe("de Lola Abdellaoui");
    expect(fr.formats.kindle.priceUsd).toBe(11.99);
    expect(fr.formats.paperback.priceUsd).toBe(16.9);
    expect(fr.formats.hardcover.priceUsd).toBe(24.99);

    const en = getInternationalEdition("en");
    expect(en.editionTitle).toBe("The Bride of the Casbah");
    expect(en.authorByline).toBe("by Lola Dz Abdellaoui");
    expect(en.formats.kindle.available).toBe(true);
    expect(en.formats.kindle.priceUsd).toBe(11.99);
    expect(en.formats.paperback.available).toBe(true);
    expect(en.formats.paperback.priceUsd).toBe(15.99);
    expect(en.formats.hardcover.available).toBe(true);
    expect(en.formats.hardcover.priceUsd).toBe(24.99);

    const ar = getInternationalEdition("ar");
    expect(ar.editionTitle).toBe("عروسة القصبة");
    expect(ar.authorByline).toBe("بقلم لولا");
    expect(ar.formats.kindle.priceUsd).toBe(11.99);
    expect(ar.formats.paperback.supported).toBe(false);
    expect(ar.formats.hardcover.supported).toBe(false);
  });

  it("generates exact Amazon URLs across the entire 3 × 3 × 14 matrix", () => {
    let checkedCombinations = 0;

    for (const lang of EDITION_LANGUAGES) {
      const edition = getInternationalEdition(lang);
      for (const formatId of BOOK_FORMATS) {
        const format = edition.formats[formatId];
        const expectedAsin = EXPECTED_ASINS[lang][formatId];
        const allForFormat = getAllAmazonUrlsForFormat(lang, formatId);

        if (!format.supported || !format.available) {
          expect(allForFormat).toEqual([]);
        } else {
          expect(allForFormat).toHaveLength(14);
        }

        for (const [countryCode, domain] of EXPECTED_MARKETPLACES) {
          checkedCombinations += 1;
          const url = getFormatAmazonUrl(lang, formatId, countryCode);

          if (!format.supported || !format.available) {
            expect(url).toBeNull();
          } else if (expectedAsin) {
            expect(url).toBe(`https://www.${domain}/dp/${expectedAsin}`);
          } else {
            expect(url).toBe(buildAmazonSearchUrl(domain, format.searchQuery!));
          }
        }
      }
    }

    expect(checkedCombinations).toBe(3 * 3 * 14);
  });

  it("rejects unauthorized domains or malformed ASINs", () => {
    expect(() => buildAmazonProductUrl("evil.example.com", "B0HWJVXRXN")).toThrow();
    expect(() => buildAmazonProductUrl("amazon.com", "INVALID!")).toThrow();
    expect(() => buildAmazonSearchUrl("evil.example.com", "book")).toThrow();
  });

  it("opens the 14-marketplace picker modal with safe external links for FR and all 3 EN editions", () => {
    render(<InternationalShowcase lang="en" data={getInternationalData()} />);

    // Default French edition has 3 available Buy on Amazon buttons
    const buyButtons = screen.getAllByRole("button", { name: /Buy on Amazon/i });
    expect(buyButtons).toHaveLength(3);

    // Click Kindle button (first format -> B0HWJVXRXN)
    fireEvent.click(buyButtons[0]);

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();

    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(14);
    for (const link of links) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
      expect(link.getAttribute("href")).toMatch(
        /^https:\/\/www\.amazon\.[a-z.]+\/dp\/B0HWJVXRXN$/
      );
      expect(link.querySelector("svg")).not.toBeNull();
    }

    // Default French edition displays the French KDP cover
    expect(screen.getByAltText("La Mariée de la Casbah")).toHaveAttribute(
      "src",
      "/assets/books/arousset-el-kasba-kdp-fr.jpg"
    );

    // Close modal & switch to English edition -> all 3 formats available + English KDP cover shown
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "English" }));
    expect(screen.getAllByRole("button", { name: /Buy on Amazon/i })).toHaveLength(3);
    expect(screen.getByAltText("The Bride of the Casbah")).toHaveAttribute(
      "src",
      "/assets/books/arousset-el-kasba-kdp-en.jpg"
    );

    // Switch to Arabic edition -> Kindle only + Arabic KDP cover shown
    fireEvent.click(screen.getByRole("tab", { name: "العربية" }));
    expect(screen.getAllByRole("button", { name: /Buy on Amazon/i })).toHaveLength(1);
    expect(screen.getByAltText("عروسة القصبة")).toHaveAttribute(
      "src",
      "/assets/books/arousset-el-kasba-kdp-ar.jpg"
    );
  });
});
