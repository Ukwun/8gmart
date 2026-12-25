"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { categories, Product, products as mockProducts } from "@/lib/mock-data";
import { isFirebaseConfigured } from "@/lib/firebase/config";
import { listPublishedProducts } from "@/lib/firebase/repositories/catalogue";
import type { ProductRecord } from "@/lib/firebase/types";

type CatalogueContextValue = { products: Product[]; loading: boolean; live: boolean; error: string | null };
const CatalogueContext = createContext<CatalogueContextValue>({ products: [], loading: false, live: false, error: null });

function mapRecord(record: ProductRecord): Product {
  const category = categories.find((item) => record.categoryIds.includes(item.slug) || item.slug === record.categorySlug);
  const kind = record.sourceType === "IMPORTED_ON_DEMAND" ? "imported" : record.sourceType === "LOCAL_SUPPLIER" ? "beauty" : category?.kind ?? "cleaning";
  const image = record.images?.find((candidate) => typeof candidate.url === "string" && candidate.url);
  return { id: record.id, slug: record.slug, name: record.name, category: category?.name ?? "8G Mart", categorySlug: category?.slug ?? record.categorySlug ?? "shop", description: record.description, price: record.defaultPriceKobo === null ? null : Math.round(record.defaultPriceKobo / 100), availability: record.availability === "IN_STOCK" ? "Ready to ship" : record.availability === "OUT_OF_STOCK" ? "Planned" : "Available on request", kind, badge: record.sourceType === "IMPORTED_ON_DEMAND" ? "On demand" : undefined, image: image ? { src: image.url, alt: image.alt || record.name } : undefined, details: ["Live Firebase catalogue record", "Availability is managed from the admin catalogue", "Product details supplied by 8G Mart"] };
}

export function CatalogueProvider({ children }: { children: React.ReactNode }) {
  const configured = isFirebaseConfigured(); const [liveProducts, setLiveProducts] = useState<Product[]>([]); const [loading, setLoading] = useState(configured); const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!configured) return;
    listPublishedProducts()
      .then((records) => setLiveProducts(records.map(mapRecord)))
      .catch((cause: unknown) => {
        console.error("Unable to load the published product catalogue.", cause);
        setError("The catalogue is temporarily unavailable. Please try again shortly.");
      })
      .finally(() => setLoading(false));
  }, [configured]);
  const value = useMemo(() => ({ products: liveProducts, loading, live: liveProducts.length > 0, error }), [liveProducts, loading, error]);
  return <CatalogueContext.Provider value={value}>{children}</CatalogueContext.Provider>;
}

export function useCatalogue() { return useContext(CatalogueContext); }
export function selectCatalogueItems(items: Product[], liveProducts: Product[]) {
  if (!liveProducts.length) return [];
  if (items.length === mockProducts.length) return liveProducts;
  if (items.length > 0 && items.every((item) => item.categorySlug === items[0].categorySlug)) return liveProducts.filter((item) => item.categorySlug === items[0].categorySlug);
  const bySlug = new Map(liveProducts.map((item) => [item.slug, item]));
  const matches = items.map((item) => bySlug.get(item.slug)).filter((item): item is Product => Boolean(item));
  return matches.length ? matches : liveProducts.slice(0, items.length);
}
