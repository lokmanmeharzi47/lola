export type Language = "ar" | "fr" | "en";

export type ResolvedTheme = "dark" | "light";

export type ThemePreference = "system" | "light" | "dark";

export type RegionTab = "algeria" | "international";

export type DeliveryType = "home" | "stopDesk";

export type LocalizedText = Record<Language, string>;

export interface Book {
  id: string;
  slug: string;
  author?: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  genre: LocalizedText;
  priceDzd: number;
  savingsDzd?: number;
  available: boolean;
  bestSeller: boolean;
  coverWebp: string;
  coverJpg: string;
  pages?: number;
  badgeText?: LocalizedText;
}

export interface Wilaya {
  code: string;
  name: LocalizedText;
  homePrice: number;
  stopDeskPrice: number | null;
}

export type BookFormatId = "kindle" | "paperback" | "hardcover";

export type EditionLanguage = "fr" | "en" | "ar";

export interface InternationalFormat {
  id: BookFormatId;
  priceUsd: number | null;
  asin: string | null;
  searchQuery?: string;
  available: boolean;
  supported: boolean;
}

export interface InternationalEdition {
  lang: EditionLanguage;
  label: string;
  nativeLabel: string;
  editionTitle: string;
  authorByline: string;
  coverAvif?: string;
  coverWebp?: string;
  coverJpg?: string;
  synopsis: LocalizedText;
  kdpNote?: LocalizedText;
  formats: Record<BookFormatId, InternationalFormat>;
}

export interface AmazonMarketplace {
  code: string;
  domain: string;
  formatDomains?: Partial<Record<BookFormatId, string>>;
  flag: string;
  name: LocalizedText;
}

export interface InternationalEditionsData {
  bookId: string;
  editions: Record<EditionLanguage, InternationalEdition>;
  marketplaces: AmazonMarketplace[];
}

export interface CartItem {
  bookId: string;
  quantity: number;
}

export interface OrderRequestPayload {
  items: CartItem[];
  customerName: string;
  phone: string;
  wilayaCode: string;
  commune: string;
  address: string;
  deliveryType: DeliveryType;
  authorSignature: boolean;
  dedicationName: string;
  notes?: string;
  language?: Language;
  website?: string; // Honeypot field — must stay empty
}

export interface ConfirmedOrderItem {
  bookId: string;
  title: LocalizedText;
  unitPriceDzd: number;
  quantity: number;
  lineTotalDzd: number;
}

export interface OrderReceipt {
  orderId: string;
  createdAt: string;
  idempotencyKey: string;
  customerName: string;
  phone: string;
  wilayaCode: string;
  wilayaName: LocalizedText;
  commune: string;
  address: string;
  deliveryType: DeliveryType;
  authorSignature: boolean;
  dedicationName: string;
  items: ConfirmedOrderItem[];
  booksSubtotalDzd: number;
  deliveryFeeDzd: number;
  totalDzd: number;
  currency: "DZD";
  language: Language;
}
