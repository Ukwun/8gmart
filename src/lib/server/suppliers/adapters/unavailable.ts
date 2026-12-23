import { SupplierError } from "../errors";
import type { SupplierCapability, SupplierProvider, SupplierProviderId } from "../types";

export class UnavailableSupplierAdapter implements SupplierProvider {
  readonly capabilities: Readonly<Partial<Record<SupplierCapability, boolean>>> = {};
  constructor(public readonly id: Exclude<SupplierProviderId, "mock">, public readonly displayName: string) {}
  protected unavailable(capability: SupplierCapability): never {
    throw new SupplierError("CAPABILITY_UNAVAILABLE", `${this.displayName} does not have a verified ${capability} integration`, false, this.id);
  }
}
