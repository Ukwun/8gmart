import "server-only";
import { getAdminDb } from "./firebase-admin";

export interface AdminMetric { label: string; valueKobo: number | null; count?: number; note: string; tone?: "positive" | "warning" | "neutral"; }
export interface AdminDashboardData {
  metrics: AdminMetric[];
  recentOrders: Array<Record<string, unknown> & { id: string }>;
  collections: Record<string, number | null>;
  hasBusinessData: boolean;
}

function asKobo(value: unknown): number { return typeof value === "number" && Number.isFinite(value) ? value : 0; }
function statusOf(data: Record<string, unknown>): string { return String(data.status ?? data.paymentStatus ?? "").toUpperCase(); }
function sumField(records: Record<string, unknown>[], fields: string[]): number {
  return records.reduce((total, record) => total + fields.reduce((value, field) => value || asKobo(record[field]), 0), 0);
}
async function collectionRecords(name: string): Promise<Array<Record<string, unknown> & { id: string }>> {
  if (!process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_CLIENT_EMAIL || !process.env.FIREBASE_PRIVATE_KEY) return [];
  const timeout = new Promise<never>((_, reject) => setTimeout(() => reject(new Error(`Firestore read timed out for ${name}`)), 1500));
  try {
    const snapshot = await Promise.race([getAdminDb().collection(name).limit(500).get(), timeout]);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    if (!(error instanceof Error && error.message.startsWith("Firestore read timed out"))) console.error(`Unable to read admin collection ${name}.`, error);
    return [];
  }
}

export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  const names = ["orders", "purchaseOrders", "inventory", "shipments", "refunds", "expenses", "products", "customers", "suppliers", "stockMovements", "auditLogs"];
  const entries = await Promise.all(names.map(async (name) => [name, await collectionRecords(name)] as const));
  const data = Object.fromEntries(entries) as Record<string, Array<Record<string, unknown> & { id: string }>>;
  const orders = data.orders ?? [];
  const paidOrders = orders.filter((order) => ["PAID", "PROCESSING", "FULFILLING", "COMPLETED", "DELIVERED"].includes(statusOf({ paymentStatus: order.paymentStatus }))).filter((order) => String(order.paymentStatus ?? "").toUpperCase() === "PAID");
  const pendingFulfilment = orders.filter((order) => ["PENDING", "PROCESSING", "PAID", "FULFILLING"].includes(String(order.status ?? "").toUpperCase()));
  const awaitingProcurement = orders.filter((order) => order.importedOrder === true || String(order.fulfilmentType ?? "").toUpperCase() === "IMPORTED_ON_DEMAND").filter((order) => !order.purchaseOrderId && String(order.status ?? "").toUpperCase() !== "CANCELLED");
  const sales = paidOrders.length ? sumField(paidOrders, ["totalKobo", "grandTotalKobo"]) : null;
  const supplierCosts = data.purchaseOrders?.length ? sumField(data.purchaseOrders, ["actualCostKobo", "totalCostKobo", "landedCostKobo"]) : null;
  const inventoryValue = data.inventory?.length ? sumField(data.inventory, ["valuationKobo", "inventoryValueKobo", "totalValueKobo"]) : null;
  const shippingCosts = data.shipments?.length ? sumField(data.shipments, ["actualCostKobo", "shippingCostKobo", "clearingCostKobo"]) : null;
  const refunds = data.refunds?.length ? sumField(data.refunds, ["amountKobo", "refundAmountKobo"]) : null;
  const expenses = data.expenses?.length ? sumField(data.expenses, ["amountKobo", "totalKobo"]) : null;
  const knownCosts = [supplierCosts, shippingCosts, refunds, expenses].every((value) => value !== null);
  const contribution = sales !== null && knownCosts ? sales - (supplierCosts ?? 0) - (shippingCosts ?? 0) - (refunds ?? 0) - (expenses ?? 0) : null;
  const recentOrders = [...orders].sort((a, b) => String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? ""))).slice(0, 8);
  const collections = Object.fromEntries(names.map((name) => [name, data[name]?.length ? data[name].length : data[name] ? 0 : null]));
  return {
    metrics: [
      { label: "Total sales", valueKobo: sales, count: paidOrders.length, note: "Paid orders only", tone: "positive" },
      { label: "Paid orders", valueKobo: null, count: paidOrders.length, note: "Verified payment status" },
      { label: "Pending fulfilment", valueKobo: null, count: pendingFulfilment.length, note: "Orders requiring action", tone: "warning" },
      { label: "Awaiting procurement", valueKobo: null, count: awaitingProcurement.length, note: "Imported orders without a purchase order", tone: "warning" },
      { label: "Supplier purchase costs", valueKobo: supplierCosts, note: "Recorded purchase costs" },
      { label: "Inventory valuation", valueKobo: inventoryValue, note: "Recorded inventory valuation" },
      { label: "Shipping costs", valueKobo: shippingCosts, note: "Recorded shipping and clearing costs" },
      { label: "Refunds", valueKobo: refunds, note: "Recorded refunds" },
      { label: "Expenses", valueKobo: expenses, note: "Recorded operating expenses" },
      { label: "Estimated contribution", valueKobo: contribution, note: "Sales less recorded costs and expenses", tone: contribution !== null && contribution >= 0 ? "positive" : "warning" },
    ],
    recentOrders,
    collections,
    hasBusinessData: names.some((name) => (data[name]?.length ?? 0) > 0),
  };
}

export async function getAdminSectionRecords(collection: string): Promise<Array<Record<string, unknown> & { id: string }>> {
  return collectionRecords(collection);
}
