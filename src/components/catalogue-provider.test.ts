import assert from "node:assert/strict";
import { test } from "node:test";
import { products } from "@/lib/mock-data";
import { selectCatalogueItems } from "./catalogue-provider";

test("does not expose local catalogue fixtures when no published products are available", () => {
  assert.deepEqual(selectCatalogueItems(products, []), []);
});

test("uses published catalogue products when available", () => {
  const publishedProduct = { ...products[0], id: "published-product", slug: "published-product" };
  assert.deepEqual(selectCatalogueItems(products, [publishedProduct]), [publishedProduct]);
});

test("uses live products for mixed-category featured sections without matching fixture slugs", () => {
  const featuredItems = products.slice(0, 4);
  const publishedProducts = [
    { ...products[0], id: "published-one", slug: "published-one" },
    { ...products[1], id: "published-two", slug: "published-two" },
  ];

  assert.deepEqual(selectCatalogueItems(featuredItems, publishedProducts), publishedProducts);
});
