import type { ProductSourceType } from "@/lib/firebase/types";

export type PaymentProvider = "paystack" | "flutterwave";
export type ShippingMode = "INCLUDED" | "CALCULATED" | "FIXED" | "MANUAL_QUOTE";
export interface CheckoutLineInput { productId?: string; variantId?: string; bundleId?: string; quantity: number; }
export interface CheckoutAddress { firstName: string; lastName: string; address: string; city: string; state: string; phone: string; }
export interface CheckoutQuoteInput { lines: CheckoutLineInput[]; address: CheckoutAddress; clientTotalKobo?: number; }
export interface ResolvedCheckoutLine extends CheckoutLineInput { name: string; sourceType: ProductSourceType; unitPriceKobo: number; lineTotalKobo: number; landedCostKobo?: number; supplierProductId?: string; supplierVariantId?: string; componentVariantIds?: string[]; componentRequirements?: Array<{ variantId: string; quantity: number }>; }
export interface CheckoutQuote { id: string; customerId: string; currency: "NGN"; lines: ResolvedCheckoutLine[]; subtotalKobo: number; shippingKobo: number; totalKobo: number; shippingMode: ShippingMode; expiresAt: string; address: CheckoutAddress; priceChanged: boolean; }
