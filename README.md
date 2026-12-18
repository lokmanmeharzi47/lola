# مكتبة لولا — Loladz Library

Official standalone trilingual (**AR / FR / EN**) e-commerce bookstore dedicated exclusively to Algerian author **Lola DZ (لولا)**.

- **Inside Algeria (COD Storefront):** Multi-book catalog, `localStorage` cart (`loladz-cart` storing only `{ bookId, quantity }`), complimentary author signature/dedication option, delivery coverage across all **58 Algerian wilayas** (Home Delivery + Stop Desk pickup auto-disabled where unavailable), Algerian phone validation, honeypot + UUID v4 `Idempotency-Key`, strict server-side pricing validation (`POST /api/orders`), Google Sheets & Telegram notifications, and `/merci` receipt page via `sessionStorage`.
- **Outside Algeria (Amazon KDP Showcase):** Dedicated international showcase for **عروسة القصبة** (*La Mariée de la Casbah* / *The Bride of the Casbah*) with FR / EN / AR language switching, format cards (Kindle, Paperback, Hardcover), and a **14-marketplace Amazon Country Picker Modal**.
- **Connection-Aware Hero:** Instant static `<picture>` (`480w`/`960w`/`1440w` in `AVIF`, `WebP`, `JPG`) for zero CLS and fast LCP, lazily upgrading to muted looping `hero.webm` / `hero.mp4` only on fast connections when `saveData` is off and `prefers-reduced-motion` is not enabled.

---

## Project Structure

```text
├── raw-assets/                   # Unoptimized source artwork & GIF (kept outside public/)
├── public/assets/
│   ├── hero/                     # Optimized hero.webm, hero.mp4, and 480w/960w/1440w AVIF/WebP/JPG
│   └── books/                    # Optimized WebP & JPG covers for all 5 books
├── scripts/optimize-assets.mjs   # Reproducible Sharp + FFmpeg media pipeline
├── src/
│   ├── app/                      # Next.js App Router pages, SEO metadata, /merci, POST /api/orders
│   ├── components/               # Modular UI components
│   ├── data/                     # Data-driven JSON: catalog, 58 wilayas, KDP editions, AR/FR/EN i18n
│   └── lib/                      # Pure cart, validation, Amazon URLs, connection check, notifications
└── tests/                        # Vitest unit & component tests
```

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your credentials:
   ```bash
   cp .env.example .env.local
   ```
   | Variable | Description |
   |---|---|
   | `NEXT_PUBLIC_SITE_URL` | Canonical production URL (SEO, sitemap, JSON-LD) |
   | `GOOGLE_SHEETS_WEBHOOK_URL` | Google Apps Script Web App endpoint for order logging |
   | `GOOGLE_SHEETS_WEBHOOK_SECRET` | Optional shared secret sent in `X-Webhook-Secret` header |
   | `TELEGRAM_BOT_TOKEN` | Telegram Bot API token for instant order alerts |
   | `TELEGRAM_CHAT_ID` | Target Telegram chat or channel ID |

3. **Re-run asset optimization (optional, if replacing media in `raw-assets/`):**
   ```bash
   npm run optimize:assets
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Updating Catalog, Prices, Tariffs, or ASINs (No Code Changes)

- **Books & local DZD prices:** Edit `src/data/catalog.json`.
- **58 Wilayas home / Stop Desk tariffs:** Edit `src/data/wilayas.json` (set `"stopDeskPrice": null` to automatically disable Stop Desk for a wilaya).
- **Amazon KDP editions, ASINs & 14 marketplaces:** Edit `src/data/international-editions.json`.
- **Arabic / French / English UI copy:** Edit `src/data/translations.json`.

---

## Verification & Tests

```bash
npm run typecheck   # TypeScript strict check
npm test            # Vitest unit & component suite
npm run build       # Production Next.js build
```

---

## Deployment (Vercel Recommended)

1. Push the repository to GitHub (keep `raw-assets/` unoptimized sources out of `public/`).
2. Import the repository in **Vercel** (framework preset: **Next.js**).
3. Add the environment variables from `.env.example` in **Project Settings → Environment Variables**.
4. Deploy. All `/assets/*` files are served with immutable cache headers and strict security headers defined in `next.config.ts`.
"# lola" 
