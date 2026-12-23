export type SearchProductType = "PRODUCT" | "BUNDLE" | "DISCOVERY";
export type SearchSort = "relevance" | "price_asc" | "price_desc" | "newest";
export interface UnifiedSearchFilters { category?: string; availability?: string; productType?: SearchProductType; minPriceKobo?: number; maxPriceKobo?: number; sort?: SearchSort; }
export interface UnifiedSearchInput { query: string; page?: number; pageSize?: number; filters?: UnifiedSearchFilters; allowDiscovery?: boolean; }
export interface PublicSearchResult { id: string; type: SearchProductType; slug?: string; name: string; description: string; images: string[]; priceKobo: number | null; currency: "NGN"; availability: "READY_TO_SHIP" | "ON_DEMAND" | "CHECKOUT_CONFIRMATION"; deliveryEstimate: string; categoryIds: string[]; requiresRevalidation: boolean; }
export interface UnifiedSearchResponse { query: string; results: PublicSearchResult[]; page: number; pageSize: number; total: number; hasNextPage: boolean; externalDiscoveryUsed: boolean; }
