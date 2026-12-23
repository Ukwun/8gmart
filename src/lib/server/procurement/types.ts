export type ProcurementMode = "MOCK" | "LIVE_DISABLED";
export type PurchaseOrderStatus = "PENDING_APPROVAL" | "SUBMITTED_MOCK" | "SUPPLIER_PAYMENT_PENDING" | "PAID" | "DISPATCHED" | "RECEIVED" | "CANCELLED" | "EXCEPTION";
export type ShipmentStatus = "PLANNED" | "CONSOLIDATING" | "IN_TRANSIT" | "CUSTOMS_CLEARANCE" | "RELEASED" | "LOCAL_DELIVERY" | "DELIVERED" | "DELAYED" | "LOST" | "DAMAGED" | "CANCELLED";
export interface ProcurementTaskResult { taskId: string; purchaseOrderIds: string[]; exceptions: string[]; alreadyProcessed: boolean; }
export interface ShipmentCostInput { freightKobo: number; clearingKobo: number; otherKobo?: number; currency: "NGN"; }
export interface StatusUpdate { status: PurchaseOrderStatus | ShipmentStatus; note?: string; idempotencyKey: string; }
