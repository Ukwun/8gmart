import { SupplierError } from "./errors";
import type { PurchaseCreationInput, SearchProductsInput, SupplierOrderLine } from "./types";

function fail(message: string): never { throw new SupplierError("VALIDATION_ERROR", message); }
export function validateSearchInput(input: SearchProductsInput): SearchProductsInput {
  if (!input.query.trim()) fail("Search query is required");
  if (input.query.length > 200) fail("Search query is too long");
  const page = input.page ?? 1;
  const pageSize = input.pageSize ?? 20;
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100) fail("Invalid pagination");
  return { ...input, query: input.query.trim(), page, pageSize };
}
export function validateLines(lines: SupplierOrderLine[]): void {
  if (!lines.length || lines.length > 100) fail("Purchase must contain between 1 and 100 lines");
  for (const line of lines) {
    if (!line.supplierProductId || !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 10000) fail("Invalid purchase line");
  }
}
export function validatePurchaseCreation(input: PurchaseCreationInput): PurchaseCreationInput {
  validateLines(input.lines);
  if (!input.idempotencyKey || input.idempotencyKey.length > 200) fail("A valid idempotency key is required");
  return input;
}
