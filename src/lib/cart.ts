import type { Book, CartItem } from "./types";

export const CART_STORAGE_KEY = "loladz-cart";
export const LAST_ORDER_SESSION_KEY = "loladz-last-order";
export const LANGUAGE_STORAGE_KEY = "loladz-lang";

export const MIN_ITEM_QUANTITY = 1;
export const MAX_ITEM_QUANTITY = 99;

export function sanitizeCartItems(raw: unknown, catalog: Book[]): CartItem[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const availableBookIds = new Set(
    catalog.filter((book) => book.available).map((book) => book.id)
  );
  const merged = new Map<string, number>();

  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const record = entry as Record<string, unknown>;
    const bookId = typeof record.bookId === "string" ? record.bookId : "";
    const qty = typeof record.quantity === "number" ? Math.floor(record.quantity) : 0;

    if (!availableBookIds.has(bookId) || !Number.isFinite(qty) || qty < MIN_ITEM_QUANTITY) {
      continue;
    }

    const current = merged.get(bookId) ?? 0;
    merged.set(bookId, Math.min(MAX_ITEM_QUANTITY, current + qty));
  }

  return Array.from(merged.entries()).map(([bookId, quantity]) => ({
    bookId,
    quantity,
  }));
}

export function addBookToCart(
  items: CartItem[],
  bookId: string,
  catalog: Book[],
  delta = 1
): CartItem[] {
  const book = catalog.find((item) => item.id === bookId);
  if (!book || !book.available || delta <= 0) {
    return items;
  }

  const existing = items.find((item) => item.bookId === bookId);
  if (existing) {
    const nextQty = Math.min(MAX_ITEM_QUANTITY, existing.quantity + Math.floor(delta));
    return items.map((item) =>
      item.bookId === bookId ? { bookId: item.bookId, quantity: nextQty } : item
    );
  }

  return [
    ...items,
    { bookId, quantity: Math.min(MAX_ITEM_QUANTITY, Math.max(MIN_ITEM_QUANTITY, Math.floor(delta))) },
  ];
}

export function updateBookQuantity(
  items: CartItem[],
  bookId: string,
  quantity: number,
  catalog: Book[]
): CartItem[] {
  const rounded = Math.floor(quantity);
  if (rounded <= 0) {
    return removeBookFromCart(items, bookId);
  }

  const book = catalog.find((item) => item.id === bookId);
  if (!book || !book.available) {
    return removeBookFromCart(items, bookId);
  }

  const clamped = Math.min(MAX_ITEM_QUANTITY, rounded);
  const exists = items.some((item) => item.bookId === bookId);
  if (!exists) {
    return [...items, { bookId, quantity: clamped }];
  }

  return items.map((item) =>
    item.bookId === bookId ? { bookId: item.bookId, quantity: clamped } : item
  );
}

export function removeBookFromCart(items: CartItem[], bookId: string): CartItem[] {
  return items.filter((item) => item.bookId !== bookId);
}

export function getCartTotalCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function getCartSubtotalDzd(items: CartItem[], catalog: Book[]): number {
  const byId = new Map(catalog.map((book) => [book.id, book]));
  return items.reduce((sum, item) => {
    const book = byId.get(item.bookId);
    if (!book || !book.available) return sum;
    return sum + book.priceDzd * item.quantity;
  }, 0);
}

export function serializeCartForStorage(items: CartItem[]): string {
  // Strictly persist ONLY { bookId, quantity } — never personal data.
  const minimal = items.map(({ bookId, quantity }) => ({ bookId, quantity }));
  return JSON.stringify(minimal);
}

export function loadCartFromStorage(catalog: Book[]): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return sanitizeCartItems(parsed, catalog);
  } catch {
    return [];
  }
}

export function saveCartToStorage(items: CartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    if (items.length === 0) {
      window.localStorage.removeItem(CART_STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(CART_STORAGE_KEY, serializeCartForStorage(items));
  } catch {
    // Ignore storage quota or private-mode exceptions gracefully
  }
}
