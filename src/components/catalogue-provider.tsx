"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { categories, Product, products as mockProducts } from "@/lib/mock-data";
import { allSuppliedCatalogueDrafts } from "@/lib/catalogue-spec";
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

function mapDraft(draft: (typeof allSuppliedCatalogueDrafts)[number]): Product {
  const category = categories.find((item) => item.slug === draft.categoryId);
  const kind = draft.productType === "Bundle" ? "bundle" : category?.kind ?? "cleaning";
  const matchingImages: Record<string, { src: string; alt: string }> = {
    HC001: { src: "/products/white-electric-spin-scrubber-square.webp", alt: "Cordless electric spin scrubber" },
    HC006: { src: "/catalogue/small-cleaning-detail-brush.webp", alt: "Detail cleaning brush set" },
    HC009: { src: "/hero/modern-electric-cleaning-kit.webp", alt: "Home Cleaning Kit Bundle" },
    BP007: { src: "/products/waist-trainer-shapewear.webp", alt: "Waist trainer shapewear" },
    BP009: { src: "/products/satin-hair-scrunchies.webp", alt: "Satin hair scrunchies" },
    BP011: { src: "/products/cotton-pads-container.webp", alt: "Cosmetic cotton pads" },
    BP013: { src: "/hero/luxury-beauty-care-bundle.webp", alt: "Body Care and Personal Care Bundle" },
    KP001: { src: "/products/mini-food-chopper.webp", alt: "Electric mini food chopper" },
    KP002: { src: "/products/mandoline-vegetable-slicer.webp", alt: "Mandoline vegetable slicer" },
    KP003: { src: "/products/wooden-cutting-boards-set.webp", alt: "Wooden kitchen cutting boards" },
    KP004: { src: "/products/stainless-knife-set-bright-kitchen.webp", alt: "Kitchen knife set" },
    KP005: { src: "/catalogue/kitchen-knife-block-set.webp", alt: "Kitchen knife block storage stand" },
    KP009: { src: "/products/stainless-steel-balloon-whisk.webp", alt: "Kitchen balloon whisk" },
    KP012: { src: "/hero/vibrant-kitchen-prep-bundle.webp", alt: "Kitchen Preparation Bundle" },
    MG001: { src: "/products/cordless-hair-trimmer.webp", alt: "Professional cordless hair trimmer" },
    MG006: { src: "/catalogue/aftershave-balm.webp", alt: "Aftershave balm" },
    MG013: { src: "/hero/premium-mens-grooming-essentials.webp", alt: "Men's Grooming Bundle" },
  };
  const image = matchingImages[draft.id] ?? draft.images[0];
  const imageUrl = image ? ("src" in image ? image.src : (image as { url: string }).url) : undefined;
  return { id: draft.id, slug: draft.slug, name: draft.name, category: category?.name ?? draft.categoryId, categorySlug: draft.categoryId, description: draft.shortDescription, price: null, availability: "Available on request", kind, badge: "Catalogue preview", isBundle: draft.productType === "Bundle", image: imageUrl ? { src: imageUrl, alt: image.alt || draft.name } : undefined, details: [...draft.features, "Price and stock will be added before launch"] };
}

const draftProducts = allSuppliedCatalogueDrafts.map(mapDraft);

export function CatalogueProvider({ children }: { children: React.ReactNode }) {
  const configured = isFirebaseConfigured(); const [liveProducts, setLiveProducts] = useState<Product[]>([]); const [loading, setLoading] = useState(configured); const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!configured) return;
    listPublishedProducts()
      .then((records) => setLiveProducts(records.map(mapRecord)))
      .catch((cause: unknown) => {
        console.error("Unable to load the published product catalogue.", cause);
        // Keep the approved catalogue visible while Firestore is empty or temporarily unavailable.
        // Prices and stock remain null, so these records cannot be purchased until verified data exists.
        setError(null);
      })
      .finally(() => setLoading(false));
  }, [configured]);
  const products = liveProducts.length > 0 ? liveProducts : draftProducts;
  const value = useMemo(() => ({ products, loading, live: liveProducts.length > 0, error }), [products, liveProducts.length, loading, error]);
  return <CatalogueContext.Provider value={value}>{children}</CatalogueContext.Provider>;
}

export function useCatalogue() { return useContext(CatalogueContext); }
export function selectCatalogueItems(items: Product[], liveProducts: Product[]) {
  if (!liveProducts.length) return items;
  if (items.length === mockProducts.length) return liveProducts;
  if (items.length > 0 && items.every((item) => item.categorySlug === items[0].categorySlug)) return liveProducts.filter((item) => item.categorySlug === items[0].categorySlug);
  const bySlug = new Map(liveProducts.map((item) => [item.slug, item]));
  const matches = items.map((item) => bySlug.get(item.slug)).filter((item): item is Product => Boolean(item));
  return matches.length ? matches : liveProducts.slice(0, items.length);
}
