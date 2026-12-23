import type { SupplierProvider } from "../types";
import type { ProductDetailsInput, SearchProductsInput, SearchProductsResult, NormalizedProduct, SupplierPricingInput } from "../types";

const mockProduct: NormalizedProduct = {
  provider: "mock", supplierProductId: "mock-product-1", title: "Mock Supplier Product", description: "Test fixture only", images: [],
  variants: [{ id: "mock-variant-1", supplierVariantId: "mock-variant-1", name: "Default", attributes: {}, price: { amountMinor: 1000, currency: "CNY" }, available: true }],
  price: { amountMinor: 1000, currency: "CNY" }, available: true, sourceReference: "mock://supplier/mock-product-1",
};
export class MockSupplierAdapter implements SupplierProvider {
  readonly id = "mock" as const;
  readonly displayName = "Mock supplier (development only)";
  readonly capabilities = { productSearch: true, productDetails: true, productImages: true, productVariants: true, supplierPricing: true, availability: true, purchasePreview: true, orderStatus: true } as const;
  async searchProducts(input: SearchProductsInput): Promise<SearchProductsResult> { return { products: input.query ? [mockProduct] : [], page: input.page ?? 1, pageSize: input.pageSize ?? 20, totalKnown: 1 }; }
  async getProductDetails(input: ProductDetailsInput): Promise<NormalizedProduct> { void input; return structuredClone(mockProduct); }
  async getProductImages(input: { supplierProductId: string }): Promise<string[]> { void input; return []; }
  async getProductVariants(input: { supplierProductId: string }) { void input; return structuredClone(mockProduct.variants); }
  async getSupplierPricing(input: SupplierPricingInput) { void input; return { provider: "mock" as const, supplierProductId: mockProduct.supplierProductId, price: mockProduct.price, capturedAt: new Date().toISOString(), availability: true }; }
  async checkAvailability(input: ProductDetailsInput) { void input; return { supplierProductId: mockProduct.supplierProductId, available: true, checkedAt: new Date().toISOString() }; }
  async previewPurchase(input: { lines: { supplierProductId: string; quantity: number }[] }) { const total = input.lines.reduce((sum, line) => sum + line.quantity * mockProduct.price.amountMinor, 0); return { provider: "mock" as const, lines: input.lines, subtotal: { amountMinor: total, currency: "CNY" as const }, total: { amountMinor: total, currency: "CNY" as const }, available: true }; }
  async getOrderStatus(input: { supplierOrderId: string }) { return { provider: "mock" as const, supplierOrderId: input.supplierOrderId, status: "PENDING", lines: [] }; }
}
export const mockSupplierAdapter = new MockSupplierAdapter();
