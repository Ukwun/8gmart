import { notFound } from "next/navigation";
import { ListingPage } from "@/components/storefront";
import { getCategory, products } from "@/lib/mock-data";

export const instant = false;

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const category = getCategory(slug); if (!category || slug === "mens-grooming") notFound(); return <ListingPage eyebrow={category.eyebrow} title={category.name} description={category.description} items={products.filter((product) => product.categorySlug === slug)} />; }
