import { randomUUID } from "node:crypto";
import { SupplierError, normalizeSupplierError } from "./errors";
import { InMemorySupplierCache } from "./cache";
import { InMemoryRateLimiter } from "./rate-limiter";
import { supplierLog } from "./logger";
import { SupplierHealthMonitor } from "./health";
import { validatePurchaseCreation, validateSearchInput, validateLines } from "./validation";
import { supplierProviderRegistry, SupplierProviderRegistry } from "./registry";
import type { ProductDetailsInput, PurchaseCreationInput, PurchasePreviewInput, SearchProductsInput, SearchProductsResult, SupplierOrderIdInput, SupplierPriceSnapshot, SupplierProvider, SupplierProviderId } from "./types";

const capabilityForOperation: Record<string, string> = {
  searchProducts: "productSearch", getProductDetails: "productDetails", getProductImages: "productImages", getProductVariants: "productVariants",
  getSupplierPricing: "supplierPricing", checkAvailability: "availability", previewPurchase: "purchasePreview", createPurchase: "purchaseCreation",
  paySupplier: "supplierPayment", getOrderStatus: "orderStatus", getDomesticShipping: "domesticShipping", getInternationalFulfilment: "internationalFulfilment",
  cancelOrder: "cancellation", refundOrder: "refunds",
};

export class SupplierService {
  constructor(private readonly registry: SupplierProviderRegistry = supplierProviderRegistry, private readonly cache = new InMemorySupplierCache(), private readonly limiter = new InMemoryRateLimiter(30, 60_000), private readonly snapshotWriter: (snapshot: SupplierPriceSnapshot) => Promise<string> = async () => { throw new SupplierError("NOT_CONFIGURED", "No supplier snapshot store configured"); }, readonly health = new SupplierHealthMonitor()) {}
  private provider(id: SupplierProviderId): SupplierProvider { return this.registry.get(id); }
  private async call<T>(id: SupplierProviderId, capability: keyof SupplierProvider, operation: () => Promise<T>): Promise<T> {
    const provider = this.provider(id);
    const declaredCapability = capabilityForOperation[String(capability)];
    if (provider.capabilities[declaredCapability as keyof typeof provider.capabilities] !== true) throw new SupplierError("CAPABILITY_UNAVAILABLE", `${provider.displayName} does not support ${declaredCapability}`, false, id);
    this.limiter.check(id); const requestId = randomUUID(); const started = Date.now();
    try { const result = await operation(); this.health.recordSuccess(id); supplierLog("provider_request_succeeded", { provider: id, requestId, durationMs: Date.now() - started }); return result; }
    catch (error) { const normalized = normalizeSupplierError(error, id); this.health.recordFailure(id, normalized.code, normalized.retryable); supplierLog("provider_request_failed", { provider: id, requestId, durationMs: Date.now() - started, errorCode: normalized.code }); throw normalized; }
  }
  async searchProducts(id: SupplierProviderId, input: SearchProductsInput): Promise<SearchProductsResult> {
    const valid = validateSearchInput(input); const key = `${id}:search:${JSON.stringify(valid)}`; const cached = this.cache.get<SearchProductsResult>(key); if (cached) return cached;
    const result = await this.call(id, "searchProducts", () => this.provider(id).searchProducts!(valid)); this.cache.set(key, result, 60_000); return result;
  }
  getProductDetails(id: SupplierProviderId, input: ProductDetailsInput) { return this.call(id, "getProductDetails", () => this.provider(id).getProductDetails!(input)); }
  getSupplierPricing(id: SupplierProviderId, input: { supplierProductId: string; supplierVariantId?: string; quantity?: number }) { return this.call(id, "getSupplierPricing", () => this.provider(id).getSupplierPricing!(input)); }
  checkAvailability(id: SupplierProviderId, input: ProductDetailsInput) { return this.call(id, "checkAvailability", () => this.provider(id).checkAvailability!(input)); }
  previewPurchase(id: SupplierProviderId, input: PurchasePreviewInput) { validateLines(input.lines); return this.call(id, "previewPurchase", () => this.provider(id).previewPurchase!(input)); }
  createPurchase(id: SupplierProviderId, input: PurchaseCreationInput) { validatePurchaseCreation(input); return this.call(id, "createPurchase", () => this.provider(id).createPurchase!(input)); }
  getOrderStatus(id: SupplierProviderId, input: SupplierOrderIdInput) { return this.call(id, "getOrderStatus", () => this.provider(id).getOrderStatus!(input)); }
  cancelOrder(id: SupplierProviderId, input: SupplierOrderIdInput) { return this.call(id, "cancelOrder", () => this.provider(id).cancelOrder!(input)); }
  refundOrder(id: SupplierProviderId, input: SupplierOrderIdInput) { return this.call(id, "refundOrder", () => this.provider(id).refundOrder!(input)); }
  savePriceSnapshot(snapshot: SupplierPriceSnapshot): Promise<string> { return this.snapshotWriter(snapshot); }
}
