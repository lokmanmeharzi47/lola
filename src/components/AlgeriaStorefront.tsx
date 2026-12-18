"use client";

import { getDictionary } from "@/lib/i18n";
import type { Book, CartItem, Language, Wilaya } from "@/lib/types";
import { BookCard } from "./BookCard";
import { CartAndCheckout } from "./CartAndCheckout";

interface AlgeriaStorefrontProps {
  lang: Language;
  catalog: Book[];
  halimCatalog: Book[];
  wilayas: Wilaya[];
  cart: CartItem[];
  onAddToCart: (bookId: string) => void;
  onUpdateQty: (bookId: string, quantity: number) => void;
  onRemoveItem: (bookId: string) => void;
  onClearCart: () => void;
}

export function AlgeriaStorefront({
  lang,
  catalog,
  halimCatalog,
  wilayas,
  cart,
  onAddToCart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: AlgeriaStorefrontProps) {
  const t = getDictionary(lang);

  const qtyByBook = new Map(cart.map((item) => [item.bookId, item.quantity]));

  return (
    <section
      id="panel-algeria"
      role="tabpanel"
      aria-labelledby="tab-algeria"
      className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8"
    >
      {/* Section Heading */}
      <div className="mb-8 text-center lg:text-start">
        <p className="text-xs font-semibold tracking-[0.18em] text-crimson-400 uppercase">
          {t.catalog.sectionEyebrow}
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold text-gold-200 sm:text-4xl">
          {t.catalog.sectionTitle}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-parchment-200 lg:mx-0 mx-auto">
          {t.catalog.sectionSubtitle}
        </p>
      </div>

      {/* Main Split: Books Grid (2 columns on mobile & tablet) + Sticky Checkout Panel */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:col-span-7 xl:col-span-8">
          {catalog.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              lang={lang}
              quantityInCart={qtyByBook.get(book.id) ?? 0}
              onAdd={onAddToCart}
              onUpdateQty={onUpdateQty}
            />
          ))}
        </div>

        <div className="lg:col-span-5 xl:col-span-4">
          <CartAndCheckout
            lang={lang}
            catalog={catalog}
            halimCatalog={halimCatalog}
            wilayas={wilayas}
            cart={cart}
            onAddToCart={onAddToCart}
            onUpdateQty={onUpdateQty}
            onRemoveItem={onRemoveItem}
            onClearCart={onClearCart}
          />
        </div>
      </div>
    </section>
  );
}
