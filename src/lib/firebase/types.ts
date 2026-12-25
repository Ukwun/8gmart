import type { Timestamp } from "firebase/firestore";

export type UserRole = "customer" | "owner" | "admin" | "operations" | "finance" | "support";
export type ProductSourceType = "OWN_INVENTORY" | "IMPORTED_ON_DEMAND" | "LOCAL_SUPPLIER";
export type ProductStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";
export type ProductAvailability = "IN_STOCK" | "AVAILABLE_ON_DEMAND" | "OUT_OF_STOCK" | "PREORDER" | "MANUAL_QUOTE";
export type SpecificationVerificationStatus = "UNVERIFIED" | "PARTIALLY_VERIFIED" | "VERIFIED";
export type ProductPublicationStatus = ProductStatus;

export interface ProductDimensions { length: number | null; width: number | null; height: number | null; unit: "cm" | "mm" | "in" | null; }
export interface ProductSpecifications {
  materials: string[] | null;
  dimensions: ProductDimensions | null;
  weightGrams: number | null;
  colours: string[] | null;
  capacities: string[] | null;
  batteryCapacity: string | null;
  runtime: string | null;
  ingredients: string[] | null;
  packageContents: string[] | null;
  verificationStatus: SpecificationVerificationStatus;
  verificationNotes: string | null;
}

export interface UserProfile { uid: string; email: string; displayName: string | null; role: UserRole; photoURL?: string | null; createdAt: Timestamp; updatedAt: Timestamp; }
export interface Category { id: string; name: string; slug: string; description?: string; imageUrl?: string; isActive: boolean; sortOrder: number; }
export interface ProductImage { url: string; alt: string; path?: string; }
export interface ProductVariant { id: string; sku: string; name: string; attributes: Record<string, string>; priceKobo: number | null; compareAtPriceKobo?: number | null; availability: ProductAvailability; status: "DRAFT" | "ACTIVE" | "ARCHIVED"; images?: ProductImage[]; supplierVariantReference?: string | null; specifications?: Partial<ProductSpecifications>; }
export interface ProductRecord {
  id: string; sku: string; slug: string; name: string; productType: string; shortDescription: string; description: string; fullDescription?: string | null;
  benefits: string[]; features: string[]; uses: string[]; directions: string[]; warnings: string[]; categoryIds: string[]; categorySlug?: string; tags: string[];
  sourceType: ProductSourceType; status: ProductStatus; availability: ProductAvailability; images: ProductImage[]; variants: ProductVariant[];
  specifications: ProductSpecifications; defaultPriceKobo: number | null; shippingProfileId?: string; specificationStatus: SpecificationVerificationStatus;
  createdAt: Timestamp; updatedAt: Timestamp;
}
export interface BundleComponent { productId: string; variantId: string | null; quantity: number; }
export interface BundleRecord { id: string; sku: string; slug: string; name: string; description: string; componentVariantIds: string[]; components: BundleComponent[]; variants?: ProductVariant[]; status: ProductStatus; priceKobo?: number | null; createdAt: Timestamp; updatedAt: Timestamp; }
export interface CustomerProfile { uid: string; email: string; firstName?: string; lastName?: string; phone?: string; defaultAddress?: DeliveryAddress; createdAt: Timestamp; updatedAt: Timestamp; }
export interface DeliveryAddress { firstName: string; lastName: string; address: string; city: string; state: string; phone: string; }
export interface OrderRecord { id: string; orderNumber: string; customerId: string; status: string; paymentStatus: string; totalKobo: number; currency: "NGN"; deliveryAddress: DeliveryAddress; createdAt: Timestamp; updatedAt: Timestamp; }
export interface OrderItemRecord { id: string; orderId: string; productId?: string; variantId?: string; bundleId?: string; nameSnapshot: string; quantity: number; unitPriceKobo: number; lineTotalKobo: number; }
export interface StockMovementRecord { id: string; variantId: string; locationId: string; type: string; quantityDelta: number; createdAt: Timestamp; createdBy: string; }
export interface SupplierRecord { id: string; name: string; providerId?: string; status: "ACTIVE" | "INACTIVE"; }
export interface SupplierProductRecord { id: string; supplierId: string; productId: string; supplierReference: string; privateSourceUrl?: string; currency: string; latestPriceMinor: string; availability: string; updatedAt: Timestamp; }
export interface SettingsRecord { id: string; key: string; value: unknown; updatedAt: Timestamp; }
