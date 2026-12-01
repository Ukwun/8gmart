"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { categories, Product, products as mockProducts } from "@/lib/mock-data";
import { isFirebaseConfigured } from "@/lib/firebase/config";
import { listPublishedProducts } from "@/lib/firebase/repositories/catalogue";
import type { ProductRecord } from "@/lib/firebase/types";

type CatalogueContextValue = { products: Product[]; loading: boolean; live: boolean };
const CatalogueContext = createContext<CatalogueContextValue>({ products: [], loading: false, live: false });

function mapRecord(record: ProductRecord): Product {
  const category = categories.find((item) => record.categoryIds.includes(item.slug) || item.slug === record.categorySlug);
  const kind = record.sourceType === "IMPORTED_ON_DEMAND" ? "imported" : record.sourceType === "LOCAL_SUPPLIER" ? "beauty" : category?.kind ?? "cleaning";
  return { id: record.id, slug: record.slug, name: record.name, category: category?.name ?? "8G Mart", categorySlug: category?.slug ?? record.categorySlug ?? "shop", description: record.description, price: Math.round(record.defaultPriceKobo / 100), availability: record.availability === "IN_STOCK" ? "Ready to ship" : record.availability === "OUT_OF_STOCK" ? "Planned" : "Available on request", kind, badge: record.sourceType === "IMPORTED_ON_DEMAND" ? "On demand" : undefined, details: ["Live Firebase catalogue record", "Availability is managed from the admin catalogue", "Product details supplied by 8G Mart"] };
}

export function CatalogueProvider({ children }: { children: React.ReactNode }) {
  const configured = isFirebaseConfigured(); const [liveProducts, setLiveProducts] = useState<Product[]>([]); const [loading, setLoading] = useState(configured);
  useEffect(() => { if (!configured) return; listPublishedProducts().then((records) => setLiveProducts(records.map(mapRecord))).catch(() => setLiveProducts([])).finally(() => setLoading(false)); }, [configured]);
  const value = useMemo(() => ({ products: liveProducts, loading, live: liveProducts.length > 0 }), [liveProducts, loading]);
  return <CatalogueContext.Provider value={value}>{children}</CatalogueContext.Provider>;
}

export function useCatalogue() { return useContext(CatalogueContext); }
export function selectCatalogueItems(items: Product[], liveProducts: Product[]) {
  if (!liveProducts.length) return items;
  if (items.length === mockProducts.length) return liveProducts;
  if (items.length > 0 && items.every((item) => item.categorySlug === items[0].categorySlug)) return liveProducts.filter((item) => item.categorySlug === items[0].categorySlug);
  const bySlug = new Map(liveProducts.map((item) => [item.slug, item])); return items.map((item) => bySlug.get(item.slug)).filter((item): item is Product => Boolean(item));
}
