import "server-only";
import type { SupplierProviderId } from "./types";

export interface SupplierConfiguration { id: SupplierProviderId; enabled: boolean; credentialsConfigured: boolean; rateLimitPerMinute: number; }
const ids: SupplierProviderId[] = ["1688", "alibaba", "temu"];
export class SupplierConfigurationService {
  list(): SupplierConfiguration[] {
    return ids.map((id) => ({
      id,
      enabled: process.env[`SUPPLIER_${id.toUpperCase()}_ENABLED`] === "true",
      credentialsConfigured: Boolean(process.env[`SUPPLIER_${id.toUpperCase()}_API_KEY`]),
      rateLimitPerMinute: Number(process.env[`SUPPLIER_${id.toUpperCase()}_RATE_LIMIT`] ?? 30),
    }));
  }
  get(id: SupplierProviderId): SupplierConfiguration {
    if (id === "mock") return { id, enabled: true, credentialsConfigured: false, rateLimitPerMinute: 1000 };
    return this.list().find((config) => config.id === id)!;
  }
}
