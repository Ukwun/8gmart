import assert from "node:assert/strict";
import test from "node:test";
import { InMemorySupplierCache } from "./cache";
import { SupplierError } from "./errors";
import { MockSupplierAdapter } from "./adapters/mock";
import { SupplierProviderRegistry } from "./registry";
import { SupplierService } from "./service";
import { validatePurchaseCreation, validateSearchInput } from "./validation";

test("mock provider normalizes a product and declares only safe development capabilities", async () => {
  const provider = new MockSupplierAdapter();
  const result = await provider.searchProducts({ query: "scrubber" });
  assert.equal(result.products[0]?.provider, "mock");
  assert.equal((provider.capabilities as Record<string, boolean | undefined>).purchaseCreation, undefined);
});

test("service rejects unsupported production capabilities without calling an API", async () => {
  const service = new SupplierService(new SupplierProviderRegistry());
  await assert.rejects(() => service.createPurchase("1688", { lines: [{ supplierProductId: "x", quantity: 1 }], idempotencyKey: "test-key" }), (error: unknown) => error instanceof SupplierError && error.code === "CAPABILITY_UNAVAILABLE");
});

test("validation rejects malformed supplier input", () => {
  assert.throws(() => validateSearchInput({ query: " " }), (error: unknown) => error instanceof SupplierError && error.code === "VALIDATION_ERROR");
  assert.throws(() => validatePurchaseCreation({ lines: [], idempotencyKey: "key" }), (error: unknown) => error instanceof SupplierError && error.code === "VALIDATION_ERROR");
});

test("supplier search results are cached by the service", async () => {
  const provider = new MockSupplierAdapter();
  let calls = 0;
  const original = provider.searchProducts.bind(provider);
  provider.searchProducts = async (input) => { calls += 1; return original(input); };
  const service = new SupplierService(new SupplierProviderRegistry([provider]), new InMemorySupplierCache());
  await service.searchProducts("mock", { query: "test" });
  await service.searchProducts("mock", { query: "test" });
  assert.equal(calls, 1);
});
