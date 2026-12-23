import type { Timestamp } from "firebase-admin/firestore";

export type SupplierProviderId = "1688" | "alibaba" | "temu" | "mock";
export type MoneyCurrency = "NGN" | "CNY" | "USD" | "EUR" | (string & {});

export type SupplierCapability =
  | "productSearch"
  | "productDetails"
  | "productImages"
  | "productVariants"
  | "supplierPricing"
  | "availability"
  | "purchasePreview"
  | "purchaseCreation"
  | "supplierPayment"
  | "orderStatus"
  | "domesticShipping"
  | "internationalFulfilment"
  | "cancellation"
  | "refunds";

export type SupplierCapabilities = Readonly<Partial<Record<SupplierCapability, boolean>>>;

export interface SupplierMoney { amountMinor: number; currency: MoneyCurrency; }
export interface NormalizedVariant {
  id: string;
  supplierVariantId: string;
  name: string;
  attributes: Record<string, string>;
  price: SupplierMoney;
  available: boolean;
}
export interface NormalizedProduct {
  provider: SupplierProviderId;
  supplierProductId: string;
  title: string;
  description?: string;
  images: string[];
  variants: NormalizedVariant[];
  price: SupplierMoney;
  available: boolean;
  sourceReference: string;
  rawData?: unknown;
}
export interface SupplierAvailability { supplierProductId: string; available: boolean; checkedAt: string; message?: string; }
export interface SupplierPriceSnapshot {
  provider: SupplierProviderId;
  supplierProductId: string;
  supplierVariantId?: string;
  price: SupplierMoney;
  capturedAt: string;
  availability?: boolean;
}
export interface SupplierOrderLine { supplierProductId: string; supplierVariantId?: string; quantity: number; }
export interface PurchasePreview { provider: SupplierProviderId; lines: SupplierOrderLine[]; subtotal: SupplierMoney; shipping?: SupplierMoney; total: SupplierMoney; available: boolean; expiresAt?: string; }
export interface SupplierOrder { provider: SupplierProviderId; supplierOrderId: string; status: string; lines: SupplierOrderLine[]; total?: SupplierMoney; trackingReference?: string; }

export interface SearchProductsInput { query: string; page?: number; pageSize?: number; filters?: Record<string, string | string[]>; }
export interface SearchProductsResult { products: NormalizedProduct[]; page: number; pageSize: number; totalKnown?: number; }
export interface ProductDetailsInput { supplierProductId: string; }
export interface ProductImagesInput { supplierProductId: string; supplierVariantId?: string; }
export interface ProductVariantsInput { supplierProductId: string; }
export interface SupplierPricingInput { supplierProductId: string; supplierVariantId?: string; quantity?: number; }
export interface PurchasePreviewInput { lines: SupplierOrderLine[]; destination?: ShippingDestination; }
export interface PurchaseCreationInput extends PurchasePreviewInput { idempotencyKey: string; }
export interface SupplierOrderIdInput { supplierOrderId: string; }
export interface ShippingDestination { country: string; state?: string; city?: string; postalCode?: string; }

export interface SupplierProvider {
  readonly id: SupplierProviderId;
  readonly displayName: string;
  readonly capabilities: SupplierCapabilities;
  searchProducts?: (input: SearchProductsInput) => Promise<SearchProductsResult>;
  getProductDetails?: (input: ProductDetailsInput) => Promise<NormalizedProduct>;
  getProductImages?: (input: ProductImagesInput) => Promise<string[]>;
  getProductVariants?: (input: ProductVariantsInput) => Promise<NormalizedVariant[]>;
  getSupplierPricing?: (input: SupplierPricingInput) => Promise<SupplierPriceSnapshot>;
  checkAvailability?: (input: ProductDetailsInput) => Promise<SupplierAvailability>;
  previewPurchase?: (input: PurchasePreviewInput) => Promise<PurchasePreview>;
  createPurchase?: (input: PurchaseCreationInput) => Promise<SupplierOrder>;
  paySupplier?: (input: SupplierOrderIdInput) => Promise<{ supplierOrderId: string; status: string }>;
  getOrderStatus?: (input: SupplierOrderIdInput) => Promise<SupplierOrder>;
  getDomesticShipping?: (input: PurchasePreviewInput) => Promise<SupplierMoney>;
  getInternationalFulfilment?: (input: PurchasePreviewInput) => Promise<SupplierMoney>;
  cancelOrder?: (input: SupplierOrderIdInput) => Promise<{ supplierOrderId: string; status: string }>;
  refundOrder?: (input: SupplierOrderIdInput) => Promise<{ supplierOrderId: string; status: string }>;
}

export interface StoredSupplierPriceSnapshot extends SupplierPriceSnapshot { id: string; createdAt?: Timestamp; }
