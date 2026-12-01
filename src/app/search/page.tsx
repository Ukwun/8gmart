import { ListingPage } from "@/components/storefront";
import { products } from "@/lib/mock-data";

export const instant = false;

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const query = ((await searchParams).q ?? "").toLowerCase();
  const items = query ? products.filter((product) => `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(query)) : products;
  return <ListingPage eyebrow="Search" title={query ? `Results for “${query}”` : "Search the edit"} description={query ? "Temporary sample results from the preview catalogue." : "Find something useful for your home, kitchen or everyday routine."} items={items} />;
}
