export function supplierLog(event: string, data: { provider?: string; requestId?: string; durationMs?: number; errorCode?: string } = {}): void {
  // Never include credentials, raw responses, source URLs, or customer data in logs.
  console.info(JSON.stringify({ service: "supplier", event, ...data, at: new Date().toISOString() }));
}
