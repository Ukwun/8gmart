import { UnifiedSearchPage } from "@/components/unified-search";

export const instant = false;

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  return <UnifiedSearchPage initialQuery={(await searchParams).q ?? ""} />;
}
