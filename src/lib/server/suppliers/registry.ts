import type { SupplierProvider, SupplierProviderId } from "./types";
import { adapter1688 } from "./adapters/1688";
import { alibabaAdapter } from "./adapters/alibaba";
import { temuAdapter } from "./adapters/temu";
import { mockSupplierAdapter } from "./adapters/mock";

export class SupplierProviderRegistry {
  private readonly providers = new Map<SupplierProviderId, SupplierProvider>();
  constructor(providers: SupplierProvider[] = [adapter1688, alibabaAdapter, temuAdapter, mockSupplierAdapter]) { providers.forEach((provider) => this.providers.set(provider.id, provider)); }
  get(id: SupplierProviderId): SupplierProvider { const provider = this.providers.get(id); if (!provider) throw new Error(`Unknown supplier provider: ${id}`); return provider; }
  list(): SupplierProvider[] { return [...this.providers.values()]; }
}
export const supplierProviderRegistry = new SupplierProviderRegistry();
