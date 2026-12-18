import type { Metadata, Viewport } from "next";
import { Amiri, Cairo, Cinzel, Plus_Jakarta_Sans } from "next/font/google";
import catalogData from "@/data/catalog.json";
import type { Book } from "@/lib/types";
import "./globals.css";

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  display: "swap",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-cinzel",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://loladzlibrary.com";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "مكتبة لولا — Loladz Library | كتب الكاتبة الجزائرية لولا",
    template: "%s | مكتبة لولا — Loladz Library",
  },
  description:
    "المتجر الرسمي لكتب الكاتبة الجزائرية لولا (Lola DZ): عروسة القصبة، رعشة، الجن، مليكانا وديناتور. توصيل إلى 58 ولاية جزائرية مع الدفع عند الاستلام، وطبعات دولية عبر Amazon KDP.",
  keywords: [
    "مكتبة لولا",
    "Loladz Library",
    "Lola DZ",
    "عروسة القصبة",
    "La Mariée de la Casbah",
    "The Bride of the Casbah",
    "رعشة",
    "الجن",
    "مليكانا",
    "ديناتور",
    "كتب جزائرية",
    "روايات رعب جزائرية",
  ],
  authors: [{ name: "Lola DZ (لولا)" }],
  creator: "Lola DZ (لولا)",
  publisher: "مكتبة لولا — Loladz Library",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [{ url: "/assets/brand/icon.svg", type: "image/svg+xml" }],
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "مكتبة لولا — Loladz Library",
    title: "مكتبة لولا — Loladz Library | المتجر الرسمي للكاتبة لولا",
    description:
      "اكتشف مؤلفات الكاتبة الجزائرية لولا مع التوصيل إلى 58 ولاية والدفع عند الاستلام، أو اقتنِ عروسة القصبة عالمياً عبر Amazon KDP.",
    locale: "ar_DZ",
    alternateLocale: ["fr_FR", "en_US"],
    images: [
      {
        url: "/assets/hero/hero-dark-1440.jpg",
        width: 1440,
        height: 810,
        alt: "مكتبة لولا — Loladz Library",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "مكتبة لولا — Loladz Library",
    description:
      "المتجر الرسمي لكتب الكاتبة الجزائرية لولا — توصيل 58 ولاية + طبعات أمازون الدولية.",
    images: ["/assets/hero/hero-dark-1440.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

function buildJsonLd() {
  const books = catalogData as Book[];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BookStore",
        "@id": `${siteUrl}/#bookstore`,
        name: "مكتبة لولا — Loladz Library",
        url: siteUrl,
        image: `${siteUrl}/assets/hero/hero-dark-1440.jpg`,
        description:
          "Official e-commerce bookstore dedicated exclusively to Algerian author Lola DZ (لولا).",
        areaServed: "DZ",
        currenciesAccepted: "DZD, USD",
        paymentAccepted: "Cash on Delivery",
      },
      {
        "@type": "Person",
        "@id": `${siteUrl}/#author`,
        name: "Lola DZ",
        alternateName: ["لولا", "Lola Abdellaoui", "Lola Dz Abdellaoui"],
        nationality: "Algerian",
        jobTitle: "Author",
      },
      ...books.map((book) => ({
        "@type": "Book",
        "@id": `${siteUrl}/#book-${book.slug}`,
        name: book.title.ar,
        alternateName: [book.title.fr, book.title.en],
        author: { "@id": `${siteUrl}/#author` },
        image: `${siteUrl}${book.coverJpg}`,
        description: book.description.ar,
        inLanguage: "ar",
        offers: {
          "@type": "Offer",
          price: book.priceDzd,
          priceCurrency: "DZD",
          availability: book.available
            ? "https://schema.org/InStock"
            : "https://schema.org/PreOrder",
          seller: { "@id": `${siteUrl}/#bookstore` },
        },
      })),
    ],
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = buildJsonLd();

  return (
    <html
      lang="ar"
      dir="rtl"
      data-theme="dark"
      className={`${amiri.variable} ${cairo.variable} ${cinzel.variable} ${jakarta.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var p=localStorage.getItem("loladz-theme");var resolved=(p==="light"||p==="dark")?p:(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.dataset.theme=resolved;document.documentElement.dataset.themePreference=(p==="light"||p==="dark"||p==="system")?p:"system";}catch(e){}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="antialiased selection:bg-crimson-600/40 selection:text-gold-200">
        {children}
      </body>
    </html>
  );
}
