import type { OrderReceipt } from "./types";

export interface NotificationDispatchResult {
  sheets: "sent" | "skipped" | "failed";
  telegram: "sent" | "skipped" | "failed";
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function formatTelegramOrderMessage(receipt: OrderReceipt): string {
  const deliveryLabel =
    receipt.deliveryType === "home"
      ? "توصيل للمنزل (Home)"
      : "استلام من المكتب (Stop Desk)";

  const itemLines = receipt.items
    .map(
      (item) =>
        `• ${escapeHtml(item.title.ar)} (${escapeHtml(item.title.fr)}) × ${item.quantity} = <b>${item.lineTotalDzd.toLocaleString("en-US")} DZD</b>`
    )
    .join("\n");

  const signatureLine = receipt.authorSignature
    ? receipt.dedicationName
      ? `✍️ <b>توقيع لولا:</b> نعم — إهداء باسم «${escapeHtml(receipt.dedicationName)}»`
      : "✍️ <b>توقيع لولا:</b> نعم (بدون اسم محدد)"
    : "✍️ <b>توقيع لولا:</b> لا";

  return [
    `📚 <b>طلب جديد — مكتبة لولا (Loladz Library)</b>`,
    `🆔 <code>${escapeHtml(receipt.orderId)}</code>`,
    ``,
    `👤 <b>الزبون:</b> ${escapeHtml(receipt.customerName)}`,
    `📞 <b>الهاتف:</b> ${escapeHtml(receipt.phone)}`,
    `📍 <b>الولاية:</b> ${escapeHtml(receipt.wilayaCode)} - ${escapeHtml(receipt.wilayaName.ar)} (${escapeHtml(receipt.wilayaName.fr)})`,
    `🏘️ <b>البلدية:</b> ${escapeHtml(receipt.commune)}`,
    receipt.address ? `🏠 <b>العنوان:</b> ${escapeHtml(receipt.address)}` : null,
    `🚚 <b>التوصيل:</b> ${deliveryLabel}`,
    signatureLine,
    ``,
    `📖 <b>الكتب:</b>`,
    itemLines,
    ``,
    `💵 <b>مجموع الكتب:</b> ${receipt.booksSubtotalDzd.toLocaleString("en-US")} DZD`,
    `🚚 <b>التوصيل:</b> ${receipt.deliveryFeeDzd.toLocaleString("en-US")} DZD`,
    `💰 <b>المجموع الكلي (COD):</b> <b>${receipt.totalDzd.toLocaleString("en-US")} DZD</b>`,
  ]
    .filter((line): line is string => line !== null)
    .join("\n");
}

export interface GoogleSheetsOrderRow {
  orderId: string;
  createdAt: string;
  idempotencyKey: string;
  customerName: string;
  phone: string;
  wilayaCode: string;
  wilayaNameAr: string;
  wilayaNameFr: string;
  commune: string;
  address: string;
  deliveryType: OrderReceipt["deliveryType"];
  authorSignature: boolean;
  dedicationName: string;
  bookId: string;
  bookTitleAr: string;
  bookTitleFr: string;
  unitPriceDzd: number;
  quantity: number;
  lineTotalDzd: number;
  booksSubtotalDzd: number;
  deliveryFeeDzd: number;
  totalDzd: number;
  currency: "DZD";
}

export function buildGoogleSheetsOrderRows(
  receipt: OrderReceipt
): GoogleSheetsOrderRow[] {
  return receipt.items.map((item) => ({
    orderId: receipt.orderId,
    createdAt: receipt.createdAt,
    idempotencyKey: receipt.idempotencyKey,
    customerName: receipt.customerName,
    phone: receipt.phone,
    wilayaCode: receipt.wilayaCode,
    wilayaNameAr: receipt.wilayaName.ar,
    wilayaNameFr: receipt.wilayaName.fr,
    commune: receipt.commune,
    address: receipt.address,
    deliveryType: receipt.deliveryType,
    authorSignature: receipt.authorSignature,
    dedicationName: receipt.dedicationName,
    bookId: item.bookId,
    bookTitleAr: item.title.ar,
    bookTitleFr: item.title.fr,
    unitPriceDzd: item.unitPriceDzd,
    quantity: item.quantity,
    lineTotalDzd: item.lineTotalDzd,
    booksSubtotalDzd: receipt.booksSubtotalDzd,
    deliveryFeeDzd: receipt.deliveryFeeDzd,
    totalDzd: receipt.totalDzd,
    currency: receipt.currency,
  }));
}

export async function forwardOrderToGoogleSheets(
  receipt: OrderReceipt
): Promise<"sent" | "skipped" | "failed"> {
  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim();
  if (!webhookUrl) {
    return "skipped";
  }

  const sharedSecret = process.env.GOOGLE_SHEETS_WEBHOOK_SECRET?.trim();
  const rows = buildGoogleSheetsOrderRows(receipt);

  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (sharedSecret) {
      headers["X-Webhook-Secret"] = sharedSecret;
    }

    const response = await fetch(webhookUrl, {
      method: "POST",
      headers,
      redirect: "follow",
      body: JSON.stringify({
        secret: sharedSecret || undefined,
        order: receipt,
        rows,
      }),
      signal: AbortSignal.timeout(15000),
    });

    const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";
    const rawBody = await response.text().catch(() => "");

    if (!response.ok) {
      console.error(
        "[loladz] Google Sheets webhook returned status:",
        response.status,
        rawBody.slice(0, 200)
      );
      return "failed";
    }

    // Google Apps Script Web Apps return HTTP 200 even on HTML auth/error pages
    // or JSON { ok: false, error: "..." } responses — inspect the body to avoid false positives.
    if (contentType.includes("text/html") || rawBody.trimStart().startsWith("<")) {
      console.error(
        "[loladz] Google Sheets webhook returned an unexpected HTML response (check Apps Script deployment access)."
      );
      return "failed";
    }

    if (rawBody.trim().length > 0) {
      try {
        const parsed = JSON.parse(rawBody) as {
          ok?: boolean;
          error?: string;
          message?: string;
        };
        if (parsed && typeof parsed === "object" && parsed.ok === false) {
          console.error(
            "[loladz] Google Sheets webhook rejected order:",
            parsed.error ?? parsed.message ?? "unknown error"
          );
          return "failed";
        }
      } catch {
        // Non-JSON plain-text 200 acknowledgement (e.g. "OK") is allowed
      }
    }

    return "sent";
  } catch (error) {
    console.error(
      "[loladz] Google Sheets webhook failed:",
      error instanceof Error ? error.message : "unknown error"
    );
    return "failed";
  }
}

export async function sendTelegramOrderNotification(
  receipt: OrderReceipt
): Promise<"sent" | "skipped" | "failed"> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (!botToken || !chatId) {
    return "skipped";
  }

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: formatTelegramOrderMessage(receipt),
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
        signal: AbortSignal.timeout(10000),
      }
    );

    const rawBody = await response.text().catch(() => "");
    let parsed: { ok?: boolean; description?: string; error_code?: number } | null = null;
    if (rawBody.trim().length > 0) {
      try {
        parsed = JSON.parse(rawBody) as {
          ok?: boolean;
          description?: string;
          error_code?: number;
        };
      } catch {
        parsed = null;
      }
    }

    if (!response.ok || parsed?.ok === false) {
      console.error(
        "[loladz] Telegram API error:",
        response.status,
        parsed?.description ?? rawBody.slice(0, 200)
      );
      return "failed";
    }
    return "sent";
  } catch (error) {
    console.error(
      "[loladz] Telegram notification failed:",
      error instanceof Error ? error.message : "unknown error"
    );
    return "failed";
  }
}

export async function dispatchOrderNotifications(
  receipt: OrderReceipt
): Promise<NotificationDispatchResult> {
  const [sheets, telegram] = await Promise.all([
    forwardOrderToGoogleSheets(receipt),
    sendTelegramOrderNotification(receipt),
  ]);

  return { sheets, telegram };
}
