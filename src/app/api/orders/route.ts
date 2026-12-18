import { NextResponse } from "next/server";
import catalogData from "@/data/catalog.json";
import halimCatalogData from "@/data/halim-catalog.json";
import wilayasData from "@/data/wilayas.json";
import { dispatchOrderNotifications } from "@/lib/notifications";
import type { Book, OrderReceipt, OrderRequestPayload, Wilaya } from "@/lib/types";
import {
  generateUuidV4,
  isValidUuidV4,
  validateAndCalculateOrder,
} from "@/lib/validation";

const catalog: Book[] = [
  ...(catalogData as Book[]),
  ...(halimCatalogData as Book[]),
];
const wilayas = wilayasData as Wilaya[];

// Short-lived in-process deduplication for burst duplicate clicks / retries.
// Persistent deduplication is also supported downstream via `receipt.idempotencyKey` in Apps Script.
const IDEMPOTENCY_TTL_MS = 15 * 60 * 1000;
const recentOrders = new Map<string, { receipt: OrderReceipt; expiresAt: number }>();
const inFlightOrders = new Map<
  string,
  Promise<{ ok: boolean; receipt: OrderReceipt; notifications: Awaited<ReturnType<typeof dispatchOrderNotifications>> }>
>();

function pruneExpiredKeys(now: number) {
  for (const [key, entry] of recentOrders.entries()) {
    if (entry.expiresAt <= now) {
      recentOrders.delete(key);
    }
  }
}

function generateOrderReference(): string {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const randomSuffix = generateUuidV4().replace(/-/g, "").slice(0, 6).toUpperCase();
  return `LOLA-${y}${m}${d}-${randomSuffix}`;
}

export async function POST(request: Request) {
  const idempotencyKey = request.headers.get("Idempotency-Key")?.trim() ?? "";

  if (!idempotencyKey || !isValidUuidV4(idempotencyKey)) {
    return NextResponse.json(
      { ok: false, errorCode: "serverError", message: "Invalid or missing Idempotency-Key header." },
      { status: 400 }
    );
  }

  let body: Partial<OrderRequestPayload>;
  try {
    body = (await request.json()) as Partial<OrderRequestPayload>;
  } catch {
    return NextResponse.json(
      { ok: false, errorCode: "serverError", message: "Malformed JSON request body." },
      { status: 400 }
    );
  }

  // Honeypot anti-bot check: silently accept without forwarding to Sheets or Telegram.
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json(
      {
        ok: true,
        order: {
          orderId: generateOrderReference(),
          createdAt: new Date().toISOString(),
          idempotencyKey,
        },
      },
      { status: 200 }
    );
  }

  const now = Date.now();
  pruneExpiredKeys(now);
  const cached = recentOrders.get(idempotencyKey);
  if (cached) {
    return NextResponse.json(
      { ok: true, deduplicated: true, order: cached.receipt },
      { status: 200 }
    );
  }

  const existingInFlight = inFlightOrders.get(idempotencyKey);
  if (existingInFlight) {
    const result = await existingInFlight;
    if (!result.ok) {
      return NextResponse.json(
        {
          ok: false,
          errorCode: "serverError",
          notifications: result.notifications,
        },
        { status: 502 }
      );
    }
    return NextResponse.json(
      {
        ok: true,
        deduplicated: true,
        order: result.receipt,
        notifications: result.notifications,
      },
      { status: 200 }
    );
  }

  const validation = validateAndCalculateOrder(body, catalog, wilayas);
  if (!validation.ok) {
    return NextResponse.json(
      {
        ok: false,
        errorCode: validation.errorCode,
        fieldErrors: validation.fieldErrors,
      },
      { status: 422 }
    );
  }

  const validated = validation.data;
  const receipt: OrderReceipt = {
    orderId: generateOrderReference(),
    createdAt: new Date().toISOString(),
    idempotencyKey,
    customerName: validated.customerName,
    phone: validated.phone,
    wilayaCode: validated.wilaya.code,
    wilayaName: validated.wilaya.name,
    commune: validated.commune,
    address: validated.address,
    deliveryType: validated.deliveryType,
    authorSignature: validated.authorSignature,
    dedicationName: validated.dedicationName,
    items: validated.items,
    booksSubtotalDzd: validated.booksSubtotalDzd,
    deliveryFeeDzd: validated.deliveryFeeDzd,
    totalDzd: validated.totalDzd,
    currency: "DZD",
    language: validated.language,
  };

  const dispatchPromise = (async () => {
    const notifications = await dispatchOrderNotifications(receipt);
    const anyConfigured =
      notifications.sheets !== "skipped" || notifications.telegram !== "skipped";
    const anyDelivered =
      notifications.sheets === "sent" || notifications.telegram === "sent";
    const ok = !anyConfigured || anyDelivered;

    if (ok) {
      recentOrders.set(idempotencyKey, {
        receipt,
        expiresAt: Date.now() + IDEMPOTENCY_TTL_MS,
      });
    } else {
      console.error(
        "[loladz] Order delivery failed on all configured channels:",
        receipt.orderId,
        notifications
      );
    }

    return { ok, receipt, notifications };
  })();

  inFlightOrders.set(idempotencyKey, dispatchPromise);
  let result: Awaited<typeof dispatchPromise>;
  try {
    result = await dispatchPromise;
  } finally {
    inFlightOrders.delete(idempotencyKey);
  }

  if (!result.ok) {
    return NextResponse.json(
      {
        ok: false,
        errorCode: "serverError",
        notifications: result.notifications,
      },
      { status: 502 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      order: receipt,
      notifications: result.notifications,
    },
    { status: 201 }
  );
}
