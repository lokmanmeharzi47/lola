import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import catalogData from "@/data/catalog.json";
import halimCatalogData from "@/data/halim-catalog.json";
import internationalData from "@/data/international-editions.json";
import wilayasData from "@/data/wilayas.json";
import { BrandSplashLoader } from "@/components/LogoLoader";
import { StorefrontClient } from "@/components/StorefrontClient";
import { CART_STORAGE_KEY, LAST_ORDER_SESSION_KEY } from "@/lib/cart";
import { THEME_STORAGE_KEY } from "@/lib/theme";
import type { Book, InternationalEditionsData, Wilaya } from "@/lib/types";

const pushMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
  }),
}));

const catalog = catalogData as Book[];
const halimCatalog = halimCatalogData as Book[];
const wilayas = wilayasData as Wilaya[];
const intlData = internationalData as InternationalEditionsData;

describe("StorefrontClient end-to-end interactive UI flow", () => {
  const fetchSpy = vi.fn();

  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    pushMock.mockReset();
    fetchSpy.mockReset();
    vi.stubGlobal("fetch", fetchSpy);
    document.documentElement.lang = "ar";
    document.documentElement.dir = "rtl";
    document.documentElement.dataset.theme = "dark";
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("follows system dark/light mode automatically and lets users switch between system, light, and dark with matching hero media", () => {
    let darkMatches = true;
    const listeners = new Set<(event: MediaQueryListEvent) => void>();

    const matchMediaMock = vi.fn().mockImplementation((query: string) => ({
      matches: query === "(prefers-color-scheme: dark)" ? darkMatches : false,
      media: query,
      onchange: null,
      addEventListener: (_: string, cb: (e: MediaQueryListEvent) => void) => {
        if (query === "(prefers-color-scheme: dark)") listeners.add(cb);
      },
      removeEventListener: (_: string, cb: (e: MediaQueryListEvent) => void) => {
        listeners.delete(cb);
      },
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => true,
    }));

    vi.stubGlobal("matchMedia", matchMediaMock);

    render(
      <StorefrontClient
        catalog={catalog}
        wilayas={wilayas}
        internationalData={intlData}
      />
    );

    // Defaults to system mode -> phone in dark mode => dark theme + dark hero GIF
    expect(document.documentElement.dataset.themePreference).toBe("system");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(screen.getAllByRole("img")[0]).toHaveAttribute(
      "src",
      "/assets/hero/hero-dark-960.jpg"
    );

    // Phone switches live to light mode => auto updates to light theme + light hero GIF
    darkMatches = false;
    act(() => {
      for (const listener of listeners) {
        listener({ matches: false } as MediaQueryListEvent);
      }
    });

    return waitFor(() => {
      expect(document.documentElement.dataset.theme).toBe("light");
      expect(screen.getAllByRole("img")[0]).toHaveAttribute(
        "src",
        "/assets/hero/hero-light-960.jpg"
      );
    }).then(() => {
      // Manual Dark override
      fireEvent.click(screen.getByTestId("theme-option-dark"));
      expect(document.documentElement.dataset.theme).toBe("dark");
      expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
      expect(screen.getAllByRole("img")[0]).toHaveAttribute(
        "src",
        "/assets/hero/hero-dark-960.jpg"
      );

      // Manual Light override
      fireEvent.click(screen.getByTestId("theme-option-light"));
      expect(document.documentElement.dataset.theme).toBe("light");
      expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
      expect(screen.getAllByRole("img")[0]).toHaveAttribute(
        "src",
        "/assets/hero/hero-light-960.jpg"
      );

      // Return to System mode
      fireEvent.click(screen.getByTestId("theme-option-system"));
      expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("system");
    });
  });

  it("defaults to Arabic RTL and dynamically switches html[lang] and html[dir] for FR and EN", () => {
    render(
      <StorefrontClient
        catalog={catalog}
        wilayas={wilayas}
        internationalData={intlData}
      />
    );

    expect(document.documentElement.lang).toBe("ar");
    expect(document.documentElement.dir).toBe("rtl");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      /مكتبة لولا/
    );

    // Switch to French (LTR)
    fireEvent.click(screen.getByRole("button", { name: "Français" }));
    expect(document.documentElement.lang).toBe("fr");
    expect(document.documentElement.dir).toBe("ltr");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      /Loladz Library/
    );

    // Switch to English (LTR)
    fireEvent.click(screen.getByRole("button", { name: "English" }));
    expect(document.documentElement.lang).toBe("en");
    expect(document.documentElement.dir).toBe("ltr");
    expect(screen.getByRole("tab", { name: /Algeria Delivery/i })).toBeInTheDocument();

    // Floating WhatsApp button links directly to 0561167142 (213561167142)
    const waFloating = screen.getByTestId("whatsapp-floating-button");
    expect(waFloating).toHaveAttribute("href", "https://wa.me/213561167142");
    expect(waFloating).toHaveAttribute("target", "_blank");
    expect(waFloating).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("manages multi-book cart, disables Stop Desk on wilayas without pickup offices, and submits COD order to /merci", async () => {
    fetchSpy.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          ok: true,
          order: {
            orderId: "LOLA-261218-ABC123",
            createdAt: "2026-12-18T15:00:00.000Z",
            idempotencyKey: "11111111-1111-4111-8111-111111111111",
            customerName: "Amine Benali",
            phone: "0550123456",
            wilayaCode: "16",
            wilayaName: { ar: "الجزائر", fr: "Alger", en: "Algiers" },
            commune: "Hydra",
            address: "14 Rue Didouche Mourad",
            deliveryType: "home",
            authorSignature: true,
            dedicationName: "Amine",
            items: [
              {
                bookId: "arousset-el-kasba",
                title: catalog[0].title,
                unitPriceDzd: 1200,
                quantity: 1,
                lineTotalDzd: 1200,
              },
            ],
            booksSubtotalDzd: 1200,
            deliveryFeeDzd: 450,
            totalDzd: 1650,
            currency: "DZD",
            language: "en",
          },
        }),
        { status: 201 }
      )
    );

    render(
      <StorefrontClient
        catalog={catalog}
        halimCatalog={halimCatalog}
        wilayas={wilayas}
        internationalData={intlData}
      />
    );

    // Switch to English for unambiguous button labels
    fireEvent.click(screen.getByRole("button", { name: "English" }));

    // Add first available book (Arousset El Kasba)
    const addButtons = screen.getAllByRole("button", { name: /Add to Cart/i });
    expect(addButtons).toHaveLength(3); // 3 available books; Melikana & Dinator are Coming Soon
    fireEvent.click(addButtons[0]);

    expect(window.localStorage.getItem(CART_STORAGE_KEY)).toBe(
      JSON.stringify([{ bookId: "arousset-el-kasba", quantity: 1 }])
    );

    // Selecting Wilaya 33 (Illizi) disables Stop Desk automatically
    const wilayaSelect = screen.getByRole("combobox", { name: /Wilaya/i });
    fireEvent.change(wilayaSelect, { target: { value: "33" } });
    const stopDeskBtn = screen.getByRole("button", { name: /Stop Desk Pickup/i });
    expect(stopDeskBtn).toBeDisabled();

    // Selecting Wilaya 16 (Algiers) re-enables Stop Desk
    fireEvent.change(wilayaSelect, { target: { value: "16" } });
    expect(stopDeskBtn).not.toBeDisabled();

    // Fill checkout form
    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: "Amine Benali" },
    });
    fireEvent.change(screen.getByLabelText(/Algerian Phone Number/i), {
      target: { value: "0550123456" },
    });
    fireEvent.change(screen.getByLabelText(/Commune/i), {
      target: { value: "Hydra" },
    });
    fireEvent.change(screen.getByLabelText(/Full Street Address/i), {
      target: { value: "14 Rue Didouche Mourad" },
    });

    // Clicking Place Order opens the Pre-Confirmation Halim Upsell Modal instead of submitting directly
    fireEvent.click(screen.getByRole("button", { name: /Place Order/i }));
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(screen.getByTestId("halim-upsell-modal")).toBeInTheDocument();

    // Skipping Halim upsell submits immediately
    fireEvent.click(screen.getByTestId("upsell-skip-button"));

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledTimes(1);
      expect(pushMock).toHaveBeenCalledWith("/merci");
    });

    const [url, init] = fetchSpy.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("/api/orders");
    expect((init.headers as Record<string, string>)["Idempotency-Key"]).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    );

    // Receipt stored in sessionStorage & cart cleared from localStorage
    expect(window.sessionStorage.getItem(LAST_ORDER_SESSION_KEY)).toContain(
      "LOLA-261218-ABC123"
    );
    expect(window.localStorage.getItem(CART_STORAGE_KEY)).toBeNull();
  });

  it("reveals Halim books during pre-confirmation upsell, updates total with single delivery fee, and submits combined order", async () => {
    fetchSpy.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          ok: true,
          order: {
            orderId: "LOLA-261218-HALIM1",
            createdAt: "2026-12-18T16:00:00.000Z",
            idempotencyKey: "22222222-2222-4222-8222-222222222222",
            customerName: "Nadia Khelifi",
            phone: "0661223344",
            wilayaCode: "16",
            wilayaName: { ar: "الجزائر", fr: "Alger", en: "Algiers" },
            commune: "Kouba",
            address: "Rue des Frères 22",
            deliveryType: "home",
            authorSignature: true,
            dedicationName: "",
            items: [
              {
                bookId: "arousset-el-kasba",
                title: catalog[0].title,
                unitPriceDzd: 1200,
                quantity: 1,
                lineTotalDzd: 1200,
              },
              {
                bookId: "el-mutamarid-x",
                title: halimCatalog[0].title,
                unitPriceDzd: 1200,
                quantity: 1,
                lineTotalDzd: 1200,
              },
            ],
            booksSubtotalDzd: 2400,
            deliveryFeeDzd: 450,
            totalDzd: 2850,
            currency: "DZD",
            language: "en",
          },
        }),
        { status: 201 }
      )
    );

    render(
      <StorefrontClient
        catalog={catalog}
        halimCatalog={halimCatalog}
        wilayas={wilayas}
        internationalData={intlData}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "English" }));

    // Add Lola's Arousset El Kasba (1,200 DZD)
    fireEvent.click(screen.getAllByRole("button", { name: /Add to Cart/i })[0]);

    // Fill valid checkout form (Algiers Home Delivery = 450 DZD)
    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: "Nadia Khelifi" },
    });
    fireEvent.change(screen.getByLabelText(/Algerian Phone Number/i), {
      target: { value: "0661223344" },
    });
    fireEvent.change(screen.getByLabelText(/Commune/i), {
      target: { value: "Kouba" },
    });
    fireEvent.change(screen.getByLabelText(/Full Street Address/i), {
      target: { value: "Rue des Frères 22" },
    });

    // Click Place Order -> opens upsell modal
    fireEvent.click(screen.getByRole("button", { name: /Place Order/i }));
    const modal = screen.getByTestId("halim-upsell-modal");
    expect(modal).toBeInTheDocument();

    // Expand Halim books container
    fireEvent.click(within(modal).getByTestId("upsell-explore-button"));
    const booksContainer = within(modal).getByTestId("halim-books-container");
    expect(booksContainer).toBeInTheDocument();

    // Initial modal total = 1,200 + 450 = 1,650 DZD
    expect(within(modal).getByTestId("upsell-modal-total")).toHaveTextContent(
      "1,650 DZD"
    );

    // Add El Mutamarid X (1,200 DZD) -> switches to Added badge + updates total to 2,850 DZD (same 450 delivery fee)
    const mutamaridCard = within(booksContainer).getByTestId(
      "halim-book-el-mutamarid-x"
    );
    fireEvent.click(within(mutamaridCard).getByRole("button", { name: /Add to Cart/i }));
    expect(within(mutamaridCard).getByText(/Added ✓/i)).toBeInTheDocument();
    expect(within(modal).getByTestId("upsell-modal-total")).toHaveTextContent(
      "2,850 DZD"
    );

    // Confirm combined order
    fireEvent.click(within(modal).getByTestId("upsell-confirm-button"));

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledTimes(1);
      expect(pushMock).toHaveBeenCalledWith("/merci");
    });

    const [, init] = fetchSpy.mock.calls[0] as [string, RequestInit];
    const sentBody = JSON.parse(String(init.body)) as {
      items: Array<{ bookId: string; quantity: number }>;
    };
    expect(sentBody.items).toEqual([
      { bookId: "arousset-el-kasba", quantity: 1 },
      { bookId: "el-mutamarid-x", quantity: 1 },
    ]);
  });

  it("displays the branded logo splash loader on entry and unmounts cleanly after loading", async () => {
    vi.useFakeTimers();
    try {
      render(<BrandSplashLoader lang="ar" minDurationMs={200} />);

      const loader = screen.getByTestId("brand-logo-loader");
      expect(loader).toBeInTheDocument();
      expect(loader).toHaveTextContent("مكتبة لولا");
      expect(loader).toHaveTextContent("LOLADZ LIBRARY");

      act(() => {
        vi.advanceTimersByTime(650);
      });

      expect(screen.queryByTestId("brand-logo-loader")).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
});
