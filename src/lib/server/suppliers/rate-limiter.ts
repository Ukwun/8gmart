import { SupplierError } from "./errors";

export class InMemoryRateLimiter {
  private readonly requests = new Map<string, number[]>();
  constructor(private readonly maxRequests: number, private readonly windowMs: number) {}
  check(key: string): void {
    const now = Date.now();
    const recent = (this.requests.get(key) ?? []).filter((time) => now - time < this.windowMs);
    if (recent.length >= this.maxRequests) throw new SupplierError("RATE_LIMITED", "Supplier rate limit reached", true);
    recent.push(now); this.requests.set(key, recent);
  }
}
