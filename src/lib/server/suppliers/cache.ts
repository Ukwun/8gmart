export interface CacheEntry<T> { value: T; expiresAt: number; }
export class InMemorySupplierCache {
  private readonly values = new Map<string, CacheEntry<unknown>>();
  get<T>(key: string): T | undefined {
    const entry = this.values.get(key);
    if (!entry || entry.expiresAt <= Date.now()) { this.values.delete(key); return undefined; }
    return entry.value as T;
  }
  set<T>(key: string, value: T, ttlMs: number): void { this.values.set(key, { value, expiresAt: Date.now() + ttlMs }); }
  clear(): void { this.values.clear(); }
}
