import catalogData from "@/data/catalog.json";
import halimCatalogData from "@/data/halim-catalog.json";
import internationalData from "@/data/international-editions.json";
import wilayasData from "@/data/wilayas.json";
import { StorefrontClient } from "@/components/StorefrontClient";
import type {
  Book,
  InternationalEditionsData,
  Wilaya,
} from "@/lib/types";

export default function HomePage() {
  return (
    <StorefrontClient
      catalog={catalogData as Book[]}
      halimCatalog={halimCatalogData as Book[]}
      wilayas={wilayasData as Wilaya[]}
      internationalData={internationalData as InternationalEditionsData}
    />
  );
}
