import { CatalogueProductRoute } from "@/components/storefront";

export const instant = false;

export default async function ProductRoute({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; return <CatalogueProductRoute slug={slug} />; }
