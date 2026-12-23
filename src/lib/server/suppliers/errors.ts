export class SupplierError extends Error {
  constructor(public readonly code: string, message: string, public readonly retryable = false, public readonly provider?: string) {
    super(message);
    this.name = "SupplierError";
  }
}

export function normalizeSupplierError(error: unknown, provider?: string): SupplierError {
  if (error instanceof SupplierError) return error;
  if (error instanceof Error) return new SupplierError("PROVIDER_ERROR", error.message, false, provider);
  return new SupplierError("UNKNOWN_ERROR", "Supplier provider request failed", false, provider);
}
