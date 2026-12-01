import { notFound } from "next/navigation";
import { ProductPage } from "@/components/storefront";
import { getProduct } from "@/lib/mock-data";

export const instant = false;

export default async function ProductRoute({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; const product = getProduct(slug); if (!product) notFound(); return <ProductPage product={product} />; }
