import { MAX_ITEM_QUANTITY, MIN_ITEM_QUANTITY } from "./cart";
import type {
  Book,
  ConfirmedOrderItem,
  DeliveryType,
  Language,
  OrderRequestPayload,
  Wilaya,
} from "./types";

const ALGERIAN_PHONE_REGEX = /^(?:0[567]\d{8}|\+213[567]\d{8}|00213[567]\d{8})$/;
const UUID_V4_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function normalizeAlgerianPhone(raw: string): string {
  const cleaned = raw.trim().replace(/[\s\-().]/g, "");
  if (cleaned.startsWith("00213")) {
    return `+213${cleaned.slice(5)}`;
  }
  return cleaned;
}

export function isValidAlgerianPhone(raw: string): boolean {
  if (typeof raw !== "string") return false;
  const cleaned = raw.trim().replace(/[\s\-().]/g, "");
  return ALGERIAN_PHONE_REGEX.test(cleaned);
}

export function isValidUuidV4(value: string): boolean {
  return UUID_V4_REGEX.test(value.trim());
}

export function generateUuidV4(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  // Fallback RFC 4122 v4 generator
  const bytes = new Uint8Array(16);
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 16; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export interface ValidatedOrderData {
  items: ConfirmedOrderItem[];
  customerName: string;
  phone: string;
  wilaya: Wilaya;
  commune: string;
  address: string;
  deliveryType: DeliveryType;
  authorSignature: boolean;
  dedicationName: string;
  booksSubtotalDzd: number;
  deliveryFeeDzd: number;
  totalDzd: number;
  language: Language;
}

export type OrderValidationResult =
  | { ok: true; data: ValidatedOrderData }
  | { ok: false; errorCode: string; fieldErrors: Record<string, string> };

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, maxLength);
}

export function validateAndCalculateOrder(
  payload: Partial<OrderRequestPayload>,
  catalog: Book[],
  wilayas: Wilaya[]
): OrderValidationResult {
  const fieldErrors: Record<string, string> = {};

  // 1. Validate cart items strictly against server catalog
  if (!Array.isArray(payload.items) || payload.items.length === 0) {
    fieldErrors.items = "emptyCart";
  }

  const catalogById = new Map(catalog.map((book) => [book.id, book]));
  const mergedQtyByBook = new Map<string, number>();

  if (Array.isArray(payload.items)) {
    for (const rawItem of payload.items) {
      if (!rawItem || typeof rawItem !== "object") {
        fieldErrors.items = "unavailableBook";
        break;
      }

      const bookId = typeof rawItem.bookId === "string" ? rawItem.bookId.trim() : "";
      const quantity = rawItem.quantity;

      if (
        typeof quantity !== "number" ||
        !Number.isInteger(quantity) ||
        quantity < MIN_ITEM_QUANTITY ||
        quantity > MAX_ITEM_QUANTITY
      ) {
        fieldErrors.items = "serverError";
        break;
      }

      const book = catalogById.get(bookId);
      if (!book || !book.available) {
        fieldErrors.items = "unavailableBook";
        break;
      }

      const nextQty = (mergedQtyByBook.get(bookId) ?? 0) + quantity;
      if (nextQty > MAX_ITEM_QUANTITY) {
        fieldErrors.items = "serverError";
        break;
      }
      mergedQtyByBook.set(bookId, nextQty);
    }
  }

  // 2. Customer identity & Algerian phone
  const customerName = sanitizeText(payload.customerName, 100);
  if (customerName.length < 2) {
    fieldErrors.customerName = "invalidName";
  }

  const rawPhone = typeof payload.phone === "string" ? payload.phone : "";
  if (!isValidAlgerianPhone(rawPhone)) {
    fieldErrors.phone = "invalidPhone";
  }
  const phone = normalizeAlgerianPhone(rawPhone);

  // 3. Wilaya & delivery method
  const wilayaCode = typeof payload.wilayaCode === "string" ? payload.wilayaCode.trim() : "";
  const wilaya = wilayas.find((w) => w.code === wilayaCode);
  if (!wilaya) {
    fieldErrors.wilayaCode = "invalidWilaya";
  }

  const deliveryType: DeliveryType =
    payload.deliveryType === "stopDesk" ? "stopDesk" : "home";

  if (payload.deliveryType !== "home" && payload.deliveryType !== "stopDesk") {
    fieldErrors.deliveryType = "serverError";
  } else if (wilaya && deliveryType === "stopDesk" && wilaya.stopDeskPrice === null) {
    fieldErrors.deliveryType = "stopDeskNotAvailable";
  }

  // 4. Commune & Address
  const commune = sanitizeText(payload.commune, 100);
  if (commune.length < 2) {
    fieldErrors.commune = "invalidCommune";
  }

  const address = sanitizeText(payload.address, 250);
  if (deliveryType === "home" && address.length < 4) {
    fieldErrors.address = "invalidAddress";
  }

  if (Object.keys(fieldErrors).length > 0 || !wilaya) {
    const firstError = Object.values(fieldErrors)[0] ?? "serverError";
    return {
      ok: false,
      errorCode: firstError,
      fieldErrors,
    };
  }

  // 5. Server-side authoritative pricing calculation
  const confirmedItems: ConfirmedOrderItem[] = [];
  let booksSubtotalDzd = 0;

  for (const [bookId, quantity] of mergedQtyByBook.entries()) {
    const book = catalogById.get(bookId)!;
    const lineTotalDzd = book.priceDzd * quantity;
    booksSubtotalDzd += lineTotalDzd;
    confirmedItems.push({
      bookId: book.id,
      title: book.title,
      unitPriceDzd: book.priceDzd,
      quantity,
      lineTotalDzd,
    });
  }

  const deliveryFeeDzd =
    deliveryType === "home" ? wilaya.homePrice : (wilaya.stopDeskPrice as number);
  const totalDzd = booksSubtotalDzd + deliveryFeeDzd;

  const authorSignature = Boolean(payload.authorSignature);
  const dedicationName = authorSignature ? sanitizeText(payload.dedicationName, 80) : "";

  const language: Language =
    payload.language === "fr" || payload.language === "en" ? payload.language : "ar";

  return {
    ok: true,
    data: {
      items: confirmedItems,
      customerName,
      phone,
      wilaya,
      commune,
      address,
      deliveryType,
      authorSignature,
      dedicationName,
      booksSubtotalDzd,
      deliveryFeeDzd,
      totalDzd,
      language,
    },
  };
}
