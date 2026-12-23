import { SupplierError } from "./errors";

export interface SupplierHttpClientOptions { timeoutMs?: number; retries?: number; baseUrl?: string; headers?: Record<string, string>; }
export class SupplierHttpClient {
  constructor(private readonly options: SupplierHttpClientOptions = {}) {}
  async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    if (!this.options.baseUrl) throw new SupplierError("NOT_CONFIGURED", "Supplier API base URL is not configured");
    const retries = this.options.retries ?? 2;
    let lastError: unknown;
    for (let attempt = 0; attempt <= retries; attempt += 1) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), this.options.timeoutMs ?? 8000);
      try {
        const response = await fetch(new URL(path, this.options.baseUrl), { ...init, headers: { ...this.options.headers, ...init.headers }, signal: controller.signal });
        if (!response.ok) throw new SupplierError(`HTTP_${response.status}`, `Supplier API returned ${response.status}`, response.status >= 500);
        return await response.json() as T;
      } catch (error) {
        lastError = error;
        if (!(error instanceof SupplierError && error.retryable) && !(error instanceof DOMException && error.name === "AbortError")) throw error;
        if (attempt < retries) await new Promise((resolve) => setTimeout(resolve, 250 * 2 ** attempt));
      } finally { clearTimeout(timeout); }
    }
    throw lastError instanceof SupplierError ? lastError : new SupplierError("TIMEOUT", "Supplier API request timed out", true);
  }
}
