import type { SupplierProviderId } from "./types";

export type SupplierHealthStatus = "UNKNOWN" | "HEALTHY" | "DEGRADED" | "UNAVAILABLE";
export interface SupplierHealth { provider: SupplierProviderId; status: SupplierHealthStatus; lastCheckedAt?: string; lastSuccessAt?: string; lastErrorCode?: string; }

export class SupplierHealthMonitor {
  private readonly states = new Map<SupplierProviderId, SupplierHealth>();
  recordSuccess(provider: SupplierProviderId): void {
    const now = new Date().toISOString();
    this.states.set(provider, { provider, status: "HEALTHY", lastCheckedAt: now, lastSuccessAt: now });
  }
  recordFailure(provider: SupplierProviderId, errorCode: string, retryable: boolean): void {
    this.states.set(provider, { provider, status: retryable ? "DEGRADED" : "UNAVAILABLE", lastCheckedAt: new Date().toISOString(), lastErrorCode: errorCode });
  }
  get(provider: SupplierProviderId): SupplierHealth { return this.states.get(provider) ?? { provider, status: "UNKNOWN" }; }
  list(): SupplierHealth[] { return [...this.states.values()]; }
}
