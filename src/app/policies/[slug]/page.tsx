import { notFound } from "next/navigation";
import { ConversionInfoPage } from "@/components/storefront";

const allowed = ["shipping", "returns", "privacy"] as const;
export const instant = false;
export default async function PolicyRoute({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; if (!allowed.includes(slug as (typeof allowed)[number])) notFound(); return <ConversionInfoPage type={slug as (typeof allowed)[number]} />; }
