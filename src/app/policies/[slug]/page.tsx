import { notFound } from "next/navigation";
import { InfoPage } from "@/components/storefront";

const allowed = ["shipping", "returns", "privacy"] as const;
export const instant = false;
export default async function PolicyRoute({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; if (!allowed.includes(slug as (typeof allowed)[number])) notFound(); return <InfoPage type={slug as (typeof allowed)[number]} />; }
