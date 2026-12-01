import type { Timestamp } from "firebase/firestore";

export type UserRole = "customer" | "owner" | "admin" | "operations" | "finance" | "support";
export type ProductSourceType = "OWN_INVENTORY" | "IMPORTED_ON_DEMAND" | "LOCAL_SUPPLIER";
export type ProductStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";
export type ProductAvailability = "IN_STOCK" | "AVAILABLE_ON_DEMAND" | "OUT_OF_STOCK" | "PREORDER" | "MANUAL_QUOTE";

export interface UserProfile { uid: string; email: string; displayName: string | null; role: UserRole; photoURL?: string | null; createdAt: Timestamp; updatedAt: Timestamp; }
export interface Category { id: string; name: string; slug: string; description?: string; imageUrl?: string; isActive: boolean; sortOrder: number; }
export interface ProductImage { url: string; alt: string; path?: string; }
export interface ProductVariant { id: string; sku: string; name: string; attributes: Record<string, string>; priceKobo: number; compareAtPriceKobo?: number; availability: ProductAvailability; status: "ACTIVE" | "ARCHIVED"; }
export interface ProductRecord { id: string; slug: string; name: string; description: string; categoryIds: string[]; categorySlug?: string; tags: string[]; sourceType: ProductSourceType; status: ProductStatus; availability: ProductAvailability; images: ProductImage[]; variants: ProductVariant[]; defaultPriceKobo: number; shippingProfileId?: string; createdAt: Timestamp; updatedAt: Timestamp; }
export interface BundleComponent { variantId: string; quantity: number; }
export interface BundleRecord { id: string; slug: string; name: string; description: string; componentVariantIds: string[]; components: BundleComponent[]; status: ProductStatus; priceKobo?: number; createdAt: Timestamp; updatedAt: Timestamp; }
export interface CustomerProfile { uid: string; email: string; firstName?: string; lastName?: string; phone?: string; defaultAddress?: DeliveryAddress; createdAt: Timestamp; updatedAt: Timestamp; }
export interface DeliveryAddress { firstName: string; lastName: string; address: string; city: string; state: string; phone: string; }
export interface OrderRecord { id: string; orderNumber: string; customerId: string; status: string; paymentStatus: string; totalKobo: number; currency: "NGN"; deliveryAddress: DeliveryAddress; createdAt: Timestamp; updatedAt: Timestamp; }
export interface OrderItemRecord { id: string; orderId: string; productId?: string; variantId?: string; bundleId?: string; nameSnapshot: string; quantity: number; unitPriceKobo: number; lineTotalKobo: number; }
export interface StockMovementRecord { id: string; variantId: string; locationId: string; type: string; quantityDelta: number; createdAt: Timestamp; createdBy: string; }
export interface SupplierRecord { id: string; name: string; providerId?: string; status: "ACTIVE" | "INACTIVE"; }
export interface SupplierProductRecord { id: string; supplierId: string; productId: string; supplierReference: string; privateSourceUrl?: string; currency: string; latestPriceMinor: string; availability: string; updatedAt: Timestamp; }
export interface SettingsRecord { id: string; key: string; value: unknown; updatedAt: Timestamp; }
