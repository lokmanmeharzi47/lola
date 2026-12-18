import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as postOrder } from "@/app/api/orders/route";
import catalogData from "@/data/catalog.json";
import halimCatalogData from "@/data/halim-catalog.json";
import wilayasData from "@/data/wilayas.json";
import {
  addBookToCart,
  CART_STORAGE_KEY,
  getCartSubtotalDzd,
  getCartTotalCount,
  loadCartFromStorage,
  removeBookFromCart,
  sanitizeCartItems,
  saveCartToStorage,
  updateBookQuantity,
} from "@/lib/cart";
import type { Book, Wilaya } from "@/lib/types";
import {
  generateUuidV4,
  isValidAlgerianPhone,
  isValidUuidV4,
  normalizeAlgerianPhone,
  validateAndCalculateOrder,
} from "@/lib/validation";

const catalog = catalogData as Book[];
const halimCatalog = halimCatalogData as Book[];
const wilayas = wilayasData as Wilaya[];

describe("Catalog & 58 Wilayas data integrity", () => {
  it("contains all 5 Lola DZ books with exact availability and pricing", () => {
    const byId = new Map(catalog.map((b) => [b.id, b]));
    expect(catalog).toHaveLength(5);

    expect(byId.get("arousset-el-kasba")).toMatchObject({
      priceDzd: 1200,
      available: true,
      bestSeller: true,
    });
    expect(byId.get("rechaa")).toMatchObject({
      priceDzd: 1000,
      available: true,
      bestSeller: true,
    });
    expect(byId.get("al-jinn")).toMatchObject({
      priceDzd: 1000,
      available: true,
      bestSeller: false,
    });
    expect(byId.get("melikana")).toMatchObject({
      priceDzd: 1600,
      available: false,
    });
    expect(byId.get("dinator")).toMatchObject({
      priceDzd: 1000,
      available: false,
    });
  });

  it("contains all 7 available Halim / El Mutamarid upsell books with exact pricing", () => {
    expect(halimCatalog).toHaveLength(7);
    const byId = new Map(halimCatalog.map((b) => [b.id, b]));

    expect(byId.get("el-mutamarid-x")).toMatchObject({
      priceDzd: 1200,
      available: true,
      bestSeller: true,
    });
    expect(byId.get("el-mutamarid-trilogy-pack")).toMatchObject({
      priceDzd: 2500,
      savingsDzd: 500,
      available: true,
      bestSeller: true,
    });
    for (const id of [
      "el-mutamarid-1",
      "el-mutamarid-2",
      "el-mutamarid-3",
      "al-mushannaq",
      "sigara-afdal-min-wajhik",
    ]) {
      expect(byId.get(id)).toMatchObject({
        priceDzd: 1000,
        available: true,
      });
    }
  });

  it("covers all 58 Algerian wilayas with home delivery and selective Stop Desk", () => {
    expect(wilayas).toHaveLength(58);
    const codes = wilayas.map((w) => w.code);
    expect(codes[0]).toBe("01");
    expect(codes[57]).toBe("58");
    expect(new Set(codes).size).toBe(58);

    // Every wilaya has positive home delivery pricing
    for (const wilaya of wilayas) {
      expect(wilaya.homePrice).toBeGreaterThan(0);
    }

    // Some remote wilayas have null stopDeskPrice so UI & API disable Stop Desk
    expect(wilayas.some((w) => w.stopDeskPrice === null)).toBe(true);
    expect(wilayas.some((w) => typeof w.stopDeskPrice === "number")).toBe(true);
  });
});

describe("Cart state & privacy-safe localStorage persistence", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("adds, increments, decrements, clamps, and removes available books only", () => {
    let cart = addBookToCart([], "arousset-el-kasba", catalog, 1);
    cart = addBookToCart(cart, "rechaa", catalog, 2);
    // Coming soon books must never enter the cart
    cart = addBookToCart(cart, "melikana", catalog, 1);
    cart = addBookToCart(cart, "dinator", catalog, 1);

    expect(cart).toEqual([
      { bookId: "arousset-el-kasba", quantity: 1 },
      { bookId: "rechaa", quantity: 2 },
    ]);
    expect(getCartTotalCount(cart)).toBe(3);
    expect(getCartSubtotalDzd(cart, catalog)).toBe(1200 + 2 * 1000);

    // Clamps quantity at 99
    cart = updateBookQuantity(cart, "arousset-el-kasba", 250, catalog);
    expect(cart.find((i) => i.bookId === "arousset-el-kasba")?.quantity).toBe(99);

    // Setting quantity to 0 removes the book
    cart = updateBookQuantity(cart, "rechaa", 0, catalog);
    expect(cart).toEqual([{ bookId: "arousset-el-kasba", quantity: 99 }]);

    cart = removeBookFromCart(cart, "arousset-el-kasba");
    expect(cart).toEqual([]);
  });

  it("persists strictly { bookId, quantity } under loladz-cart with zero personal data", () => {
    const dirtyInput = [
      {
        bookId: "arousset-el-kasba",
        quantity: 2,
        customerName: "Should Be Stripped",
        phone: "0550123456",
      },
      { bookId: "melikana", quantity: 1 },
      { bookId: "al-jinn", quantity: 1 },
    ];

    const sanitized = sanitizeCartItems(dirtyInput, catalog);
    expect(sanitized).toEqual([
      { bookId: "arousset-el-kasba", quantity: 2 },
      { bookId: "al-jinn", quantity: 1 },
    ]);

    saveCartToStorage(sanitized);
    const rawStored = window.localStorage.getItem(CART_STORAGE_KEY);
    expect(rawStored).toBeTruthy();

    const parsed = JSON.parse(rawStored!) as Array<Record<string, unknown>>;
    expect(parsed).toEqual([
      { bookId: "arousset-el-kasba", quantity: 2 },
      { bookId: "al-jinn", quantity: 1 },
    ]);
    for (const item of parsed) {
      expect(Object.keys(item).sort()).toEqual(["bookId", "quantity"]);
    }

    expect(loadCartFromStorage(catalog)).toEqual(sanitized);
  });
});

describe("Algerian phone validation", () => {
  it("accepts valid 05/06/07, +213, and 00213 mobile formats", () => {
    expect(isValidAlgerianPhone("0550123456")).toBe(true);
    expect(isValidAlgerianPhone("06 61 22 33 44")).toBe(true);
    expect(isValidAlgerianPhone("07-70-11-22-33")).toBe(true);
    expect(isValidAlgerianPhone("+213550123456")).toBe(true);
    expect(isValidAlgerianPhone("+213 661 22 33 44")).toBe(true);
    expect(isValidAlgerianPhone("+213770112233")).toBe(true);
    expect(isValidAlgerianPhone("00213550123456")).toBe(true);
    expect(normalizeAlgerianPhone("00213 550 12 34 56")).toBe("+213550123456");
  });

  it("rejects invalid prefixes, landlines, short/long numbers, and foreign numbers", () => {
    expect(isValidAlgerianPhone("")).toBe(false);
    expect(isValidAlgerianPhone("021456789")).toBe(false); // Landline
    expect(isValidAlgerianPhone("0850123456")).toBe(false); // Invalid mobile prefix
    expect(isValidAlgerianPhone("055012345")).toBe(false); // 9 digits
    expect(isValidAlgerianPhone("05501234567")).toBe(false); // 11 digits
    expect(isValidAlgerianPhone("+33612345678")).toBe(false); // French number
    expect(isValidAlgerianPhone("+2130550123456")).toBe(false); // Extra leading 0 after +213
    expect(isValidAlgerianPhone("0550ABCDEF")).toBe(false);
  });
});

describe("Server-side order validation & authoritative total calculation", () => {
  it("calculates books subtotal, delivery fee, and grand total strictly from server data", () => {
    const result = validateAndCalculateOrder(
      {
        items: [
          { bookId: "arousset-el-kasba", quantity: 2 },
          { bookId: "al-jinn", quantity: 1 },
        ],
        customerName: "Amine Benali",
        phone: "0550 12 34 56",
        wilayaCode: "16", // Algiers: home 450, stopDesk 300
        commune: "Hydra",
        address: "Rue Didouche Mourad 14",
        deliveryType: "home",
        authorSignature: true,
        dedicationName: "Amine",
        language: "fr",
      },
      catalog,
      wilayas
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.data.booksSubtotalDzd).toBe(2 * 1200 + 1000);
    expect(result.data.deliveryFeeDzd).toBe(450);
    expect(result.data.totalDzd).toBe(3850);
    expect(result.data.phone).toBe("0550123456");
    expect(result.data.dedicationName).toBe("Amine");
  });

  it("calculates Stop Desk tariff accurately and rejects Stop Desk on unsupported wilayas", () => {
    const oranStopDesk = validateAndCalculateOrder(
      {
        items: [{ bookId: "rechaa", quantity: 1 }],
        customerName: "Sara Khelifi",
        phone: "+213661998877",
        wilayaCode: "31", // Oran: stopDesk 450
        commune: "Oran",
        address: "",
        deliveryType: "stopDesk",
        authorSignature: false,
        dedicationName: "ShouldBeIgnored",
      },
      catalog,
      wilayas
    );

    expect(oranStopDesk.ok).toBe(true);
    if (oranStopDesk.ok) {
      expect(oranStopDesk.data.deliveryFeeDzd).toBe(450);
      expect(oranStopDesk.data.totalDzd).toBe(1450);
      expect(oranStopDesk.data.dedicationName).toBe("");
    }

    const illiziStopDesk = validateAndCalculateOrder(
      {
        items: [{ bookId: "rechaa", quantity: 1 }],
        customerName: "Karim",
        phone: "0770112233",
        wilayaCode: "33", // Illizi: stopDeskPrice === null
        commune: "Illizi",
        address: "",
        deliveryType: "stopDesk",
        authorSignature: false,
        dedicationName: "",
      },
      catalog,
      wilayas
    );

    expect(illiziStopDesk.ok).toBe(false);
    if (!illiziStopDesk.ok) {
      expect(illiziStopDesk.fieldErrors.deliveryType).toBe("stopDeskNotAvailable");
    }
  });

  it("rejects unavailable books and out-of-range quantities", () => {
    const comingSoonOrder = validateAndCalculateOrder(
      {
        items: [{ bookId: "melikana", quantity: 1 }],
        customerName: "Lina",
        phone: "0550123456",
        wilayaCode: "16",
        commune: "Alger",
        address: "Rue 1234",
        deliveryType: "home",
        authorSignature: false,
        dedicationName: "",
      },
      catalog,
      wilayas
    );
    expect(comingSoonOrder.ok).toBe(false);

    const tooManyOrder = validateAndCalculateOrder(
      {
        items: [{ bookId: "arousset-el-kasba", quantity: 100 }],
        customerName: "Lina",
        phone: "0550123456",
        wilayaCode: "16",
        commune: "Alger",
        address: "Rue 1234",
        deliveryType: "home",
        authorSignature: false,
        dedicationName: "",
      },
      catalog,
      wilayas
    );
    expect(tooManyOrder.ok).toBe(false);
  });
});

describe("POST /api/orders route handler", () => {
  const originalEnv = { ...process.env };
  const fetchSpy = vi.fn();

  beforeEach(() => {
    fetchSpy.mockReset();
    fetchSpy.mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal("fetch", fetchSpy);
    process.env.GOOGLE_SHEETS_WEBHOOK_URL = "https://example.test/sheets";
    process.env.GOOGLE_SHEETS_WEBHOOK_SECRET = "test-secret";
    process.env.TELEGRAM_BOT_TOKEN = "12345:TESTTOKEN";
    process.env.TELEGRAM_CHAT_ID = "-100999";
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    process.env = { ...originalEnv };
  });

  it("validates UUID v4 Idempotency-Key, computes server totals, forwards notifications, and deduplicates retries", async () => {
    const key = generateUuidV4();
    expect(isValidUuidV4(key)).toBe(true);

    const payload = {
      items: [{ bookId: "arousset-el-kasba", quantity: 2 }],
      customerName: "Yasmine Mansouri",
      phone: "0661234567",
      wilayaCode: "16",
      commune: "El Biar",
      address: "12 Rue des Frères Bouadou",
      deliveryType: "home",
      authorSignature: true,
      dedicationName: "Yasmine",
      language: "ar",
      website: "",
    };

    const req1 = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": key,
      },
      body: JSON.stringify(payload),
    });

    const res1 = await postOrder(req1);
    expect(res1.status).toBe(201);
    const json1 = await res1.json();
    expect(json1.ok).toBe(true);
    expect(json1.order.booksSubtotalDzd).toBe(2400);
    expect(json1.order.deliveryFeeDzd).toBe(450);
    expect(json1.order.totalDzd).toBe(2850);
    expect(fetchSpy).toHaveBeenCalledTimes(2); // Google Sheets + Telegram

    // Retry with same Idempotency-Key returns deduplicated order without calling webhooks again
    const req2 = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": key,
      },
      body: JSON.stringify(payload),
    });

    const res2 = await postOrder(req2);
    expect(res2.status).toBe(200);
    const json2 = await res2.json();
    expect(json2.deduplicated).toBe(true);
    expect(json2.order.orderId).toBe(json1.order.orderId);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it("silently drops honeypot bot submissions without calling external webhooks", async () => {
    const req = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": generateUuidV4(),
      },
      body: JSON.stringify({
        items: [{ bookId: "arousset-el-kasba", quantity: 1 }],
        customerName: "Spam Bot",
        phone: "0550123456",
        wilayaCode: "16",
        commune: "Alger",
        address: "Bot St 1",
        deliveryType: "home",
        website: "https://spam.example",
      }),
    });

    const res = await postOrder(req);
    expect(res.status).toBe(200);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("rejects requests with missing or invalid Idempotency-Key", async () => {
    const req = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: [] }),
    });

    const res = await postOrder(req);
    expect(res.status).toBe(400);
  });

  it("validates combined Lola + Halim upsell orders with a single delivery fee and one Sheets row per book", async () => {
    const key = generateUuidV4();
    const req = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": key,
      },
      body: JSON.stringify({
        items: [
          { bookId: "arousset-el-kasba", quantity: 1 }, // Lola: 1,200 DZD
          { bookId: "el-mutamarid-trilogy-pack", quantity: 1 }, // Halim: 2,500 DZD
          { bookId: "el-mutamarid-x", quantity: 1 }, // Halim: 1,200 DZD
        ],
        customerName: "Meriem Boudiaf",
        phone: "0771234567",
        wilayaCode: "16", // Algiers Home: 450 DZD
        commune: "Bab Ezzouar",
        address: "Cité 5 Juillet Bloc B",
        deliveryType: "home",
        authorSignature: true,
        dedicationName: "Meriem",
        language: "ar",
        website: "",
      }),
    });

    const res = await postOrder(req);
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.ok).toBe(true);
    expect(json.order.items).toHaveLength(3);
    expect(json.order.booksSubtotalDzd).toBe(1200 + 2500 + 1200);
    // Delivery fee MUST stay single (450 DZD), never doubled!
    expect(json.order.deliveryFeeDzd).toBe(450);
    expect(json.order.totalDzd).toBe(5350);

    // Verify Google Sheets payload sends one row per book sharing the exact same Order ID
    const sheetsCall = fetchSpy.mock.calls.find(
      (call) => call[0] === "https://example.test/sheets"
    );
    expect(sheetsCall).toBeTruthy();
    const sheetsBody = JSON.parse(String((sheetsCall![1] as RequestInit).body)) as {
      order: { orderId: string };
      rows: Array<{ orderId: string; bookId: string; deliveryFeeDzd: number; totalDzd: number }>;
    };
    expect(sheetsBody.rows).toHaveLength(3);
    expect(sheetsBody.rows.map((r) => r.bookId)).toEqual([
      "arousset-el-kasba",
      "el-mutamarid-trilogy-pack",
      "el-mutamarid-x",
    ]);
    for (const row of sheetsBody.rows) {
      expect(row.orderId).toBe(json.order.orderId);
      expect(row.deliveryFeeDzd).toBe(450);
      expect(row.totalDzd).toBe(5350);
    }
  });

  it("detects HTTP 200 Apps Script JSON/HTML errors and fails with 502 without caching when all channels fail", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const key = generateUuidV4();
      const payload = {
        items: [{ bookId: "arousset-el-kasba", quantity: 1 }],
        customerName: "Amine Benali",
        phone: "0550123456",
        wilayaCode: "16",
        commune: "Hydra",
        address: "14 Rue Didouche Mourad",
        deliveryType: "home",
        authorSignature: false,
        dedicationName: "",
        language: "ar",
        website: "",
      };

      // Apps Script returns HTTP 200 with { ok: false } and Telegram returns { ok: false }
      fetchSpy.mockImplementation(async (url: string) => {
        if (url === "https://example.test/sheets") {
          return new Response(JSON.stringify({ ok: false, error: "Invalid secret" }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        }
        return new Response(
          JSON.stringify({ ok: false, description: "Bad Request: chat not found" }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      });

      const failedReq = new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": key,
        },
        body: JSON.stringify(payload),
      });

      const failedRes = await postOrder(failedReq);
      expect(failedRes.status).toBe(502);
      const failedJson = await failedRes.json();
      expect(failedJson.ok).toBe(false);
      expect(failedJson.notifications).toEqual({
        sheets: "failed",
        telegram: "failed",
      });

      // Now Apps Script returns an HTML login page (HTTP 200), while Telegram succeeds -> partial success (201)
      fetchSpy.mockImplementation(async (url: string) => {
        if (url === "https://example.test/sheets") {
          return new Response("<!DOCTYPE html><html><body>Sign in</body></html>", {
            status: 200,
            headers: { "Content-Type": "text/html; charset=utf-8" },
          });
        }
        return new Response(JSON.stringify({ ok: true, result: { message_id: 42 } }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      });

      // Retry with the SAME Idempotency-Key MUST NOT be blocked by cache from the failed attempt
      const retryReq = new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": key,
        },
        body: JSON.stringify(payload),
      });

      const retryRes = await postOrder(retryReq);
      expect(retryRes.status).toBe(201);
      const retryJson = await retryRes.json();
      expect(retryJson.ok).toBe(true);
      expect(retryJson.notifications).toEqual({
        sheets: "failed",
        telegram: "sent",
      });
    } finally {
      errorSpy.mockRestore();
    }
  });
});
