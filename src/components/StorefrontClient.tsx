"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  addBookToCart,
  getCartTotalCount,
  LANGUAGE_STORAGE_KEY,
  loadCartFromStorage,
  removeBookFromCart,
  saveCartToStorage,
  updateBookQuantity,
} from "@/lib/cart";
import {
  DEFAULT_LANGUAGE,
  isSupportedLanguage,
  LANGUAGE_META,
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
  Book,
  CartItem,
  InternationalEditionsData,
  Language,
  RegionTab,
  ResolvedTheme,
  ThemePreference,
  Wilaya,
} from "@/lib/types";
import { AlgeriaStorefront } from "./AlgeriaStorefront";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { HeroSection } from "./HeroSection";
import { InternationalShowcase } from "./InternationalShowcase";
import { BrandSplashLoader } from "./LogoLoader";
import { RegionSwitcher } from "./RegionSwitcher";
import { WhatsAppFloatingButton } from "./WhatsAppButton";

const EMPTY_BOOKS: Book[] = [];

interface StorefrontClientProps {
  catalog: Book[];
  halimCatalog?: Book[];
  wilayas: Wilaya[];
  internationalData: InternationalEditionsData;
}

export function StorefrontClient({
  catalog,
  halimCatalog = EMPTY_BOOKS,
  wilayas,
  internationalData,
}: StorefrontClientProps) {
  const combinedCatalog = useMemo(
    () => [...catalog, ...halimCatalog],
    [catalog, halimCatalog]
  );
  const [lang, setLang] = useState<Language>(DEFAULT_LANGUAGE);
  const [themePreference, setThemePreference] = useState<ThemePreference>(
    DEFAULT_THEME_PREFERENCE
  );
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>("dark");
  const [activeRegion, setActiveRegion] = useState<RegionTab>("algeria");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const resolvedTheme = resolveTheme(themePreference, systemTheme);

  // Hydrate persisted language, theme preference, OS color scheme & cart after mount
  useEffect(() => {
    try {
      const storedLang = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (isSupportedLanguage(storedLang)) {
        setLang(storedLang);
      }
    } catch {
      // Ignore storage access errors
    }

    setSystemTheme(getSystemTheme());
    setThemePreference(loadThemePreferenceFromStorage());
    setCart(loadCartFromStorage(combinedCatalog));
    setHydrated(true);

    return subscribeToSystemTheme((nextSystemTheme) => {
      setSystemTheme(nextSystemTheme);
    });
  }, [combinedCatalog]);

  // Synchronize document data-theme & persist preference
  useEffect(() => {
    if (!hydrated) return;
    applyResolvedThemeToDocument(resolvedTheme, themePreference);
    saveThemePreferenceToStorage(themePreference);
  }, [resolvedTheme, themePreference, hydrated]);

  // Dynamically synchronize html[lang], html[dir], and persisted language
  useEffect(() => {
    const meta = LANGUAGE_META[lang];
    document.documentElement.lang = meta.code;
    document.documentElement.dir = meta.dir;

    if (hydrated) {
      try {
        window.localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
      } catch {
        // Ignore storage errors
      }
    }
  }, [lang, hydrated]);

  // Persist ONLY { bookId, quantity }[] to localStorage under `loladz-cart`
  useEffect(() => {
    if (!hydrated) return;
    saveCartToStorage(cart);
  }, [cart, hydrated]);

  const handleLanguageChange = useCallback((nextLang: Language) => {
    setLang(nextLang);
  }, []);

  const handleThemePreferenceChange = useCallback((next: ThemePreference) => {
    setThemePreference(next);
  }, []);

  const handleRegionSelect = useCallback(
    (region: RegionTab, shouldScroll = false) => {
      setActiveRegion(region);
      if (shouldScroll && typeof document !== "undefined") {
        const el = document.getElementById("region-switcher");
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    []
  );

  const handleCartClick = useCallback(() => {
    setActiveRegion("algeria");
    window.requestAnimationFrame(() => {
      const checkoutEl = document.getElementById("checkout-section");
      checkoutEl?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, []);

  const handleAddToCart = useCallback(
    (bookId: string) => {
      setCart((prev) => addBookToCart(prev, bookId, combinedCatalog, 1));
    },
    [combinedCatalog]
  );

  const handleUpdateQty = useCallback(
    (bookId: string, quantity: number) => {
      setCart((prev) =>
        updateBookQuantity(prev, bookId, quantity, combinedCatalog)
      );
    },
    [combinedCatalog]
  );

  const handleRemoveItem = useCallback((bookId: string) => {
    setCart((prev) => removeBookFromCart(prev, bookId));
  }, []);

  const handleClearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = getCartTotalCount(cart);

  return (
    <div className="flex min-h-dvh flex-col">
      <BrandSplashLoader lang={lang} />

      <Header
        lang={lang}
        onLanguageChange={handleLanguageChange}
        themePreference={themePreference}
        onThemePreferenceChange={handleThemePreferenceChange}
        cartCount={cartCount}
        onCartClick={handleCartClick}
      />

      <main id="main-content" className="flex-1">
        <HeroSection lang={lang} resolvedTheme={resolvedTheme} />

        <RegionSwitcher
          lang={lang}
          activeRegion={activeRegion}
          onChange={(region) => handleRegionSelect(region, false)}
        />

        {activeRegion === "algeria" ? (
          <AlgeriaStorefront
            lang={lang}
            catalog={catalog}
            halimCatalog={halimCatalog}
            wilayas={wilayas}
            cart={cart}
            onAddToCart={handleAddToCart}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={handleRemoveItem}
            onClearCart={handleClearCart}
          />
        ) : (
          <InternationalShowcase lang={lang} data={internationalData} />
        )}
      </main>

      <Footer lang={lang} />
      <WhatsAppFloatingButton lang={lang} />
    </div>
  );
}
