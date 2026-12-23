import { Suspense } from "react";
import { notFound } from "next/navigation";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAdminSectionRecords } from "@/lib/server/admin-dashboard";
import { getServerUser } from "@/lib/server/authorization";
import { AdminEmptyState } from "@/components/admin-dashboard";

const sections: Record<string, { title: string; collection: string; description: string; columns: Array<[string, string]> }> = {
  products: { title: "Product management", collection: "products", description: "Manage catalogue content, publishing and product source classifications.", columns: [["name", "Product"], ["sourceType", "Source"], ["status", "Status"], ["defaultPriceKobo", "Price (kobo)"]] },
  categories: { title: "Categories & bundles", collection: "categories", description: "Organise customer-facing catalogue categories. Bundle management will use the separate bundles collection.", columns: [["name", "Name"], ["slug", "Slug"], ["isActive", "Active"], ["sortOrder", "Order"]] },
  orders: { title: "Orders", collection: "orders", description: "Review order state, payment state and fulfilment timelines.", columns: [["orderNumber", "Order"], ["customerEmail", "Customer"], ["status", "Status"], ["paymentStatus", "Payment"], ["totalKobo", "Total (kobo)"]] },
  customers: { title: "Customers", collection: "customers", description: "View customer profiles and service context. Customer data remains private to authorised staff.", columns: [["email", "Email"], ["firstName", "First name"], ["lastName", "Last name"], ["phone", "Phone"]] },
  inventory: { title: "Inventory", collection: "inventory", description: "Review current stock balances and inventory valuation. Stock movements remain append-only.", columns: [["variantId", "Variant"], ["locationId", "Location"], ["quantityOnHand", "On hand"], ["valuationKobo", "Value (kobo)"]] },
  suppliers: { title: "Suppliers", collection: "suppliers", description: "Internal supplier records and provider configuration. These details never appear in the storefront.", columns: [["name", "Supplier"], ["providerId", "Provider"], ["status", "Status"]] },
  sourcing: { title: "Product sourcing", collection: "supplierProducts", description: "Review private supplier product mappings, price snapshots and availability.", columns: [["supplierReference", "Reference"], ["supplierId", "Supplier"], ["currency", "Currency"], ["availability", "Availability"]] },
  procurement: { title: "Procurement queue", collection: "procurementTasks", description: "Review durable procurement tasks, exceptions and the purchase orders created from verified paid orders.", columns: [["orderId", "Customer order"], ["status", "Status"], ["purchaseOrderIds", "Purchase orders"], ["exceptions", "Exceptions"]] },
  "purchase-orders": { title: "Supplier purchase orders", collection: "purchaseOrders", description: "Coordinate procurement tasks created from customer demand.", columns: [["supplierId", "Supplier"], ["status", "Status"], ["totalCostKobo", "Cost (kobo)"], ["orderId", "Customer order"]] },
  shipments: { title: "International shipments", collection: "shipments", description: "Track international fulfilment, shipping and clearing costs.", columns: [["purchaseOrderId", "Purchase order"], ["status", "Status"], ["trackingReference", "Tracking"], ["actualCostKobo", "Cost (kobo)"]] },
  payments: { title: "Payments & refunds", collection: "payments", description: "Review payment records. Refund records are available through the refunds collection and remain server-authorised.", columns: [["orderId", "Order"], ["status", "Status"], ["amountKobo", "Amount (kobo)"], ["provider", "Provider"]] },
  expenses: { title: "Expenses", collection: "expenses", description: "Record and review operating expenses separately from supplier and shipping costs.", columns: [["description", "Description"], ["category", "Category"], ["amountKobo", "Amount (kobo)"], ["status", "Status"]] },
  pricing: { title: "Pricing rules", collection: "settings", description: "Pricing configuration is stored as controlled settings and should be changed only by authorised roles.", columns: [["key", "Setting"], ["value", "Value"], ["updatedAt", "Updated"]] },
  settings: { title: "Settings & access", collection: "adminUsers", description: "Manage admin roles and store settings through approved server-side workflows.", columns: [["email", "Email"], ["role", "Role"], ["active", "Active"]] },
  "audit-logs": { title: "Audit logs", collection: "auditLogs", description: "Review the immutable history of critical business changes.", columns: [["action", "Action"], ["collection", "Collection"], ["actorUid", "Actor"], ["createdAt", "Created"]] },
};

export const instant = false;

function display(value: unknown): string { if (value === null || value === undefined || value === "") return "—"; if (typeof value === "object") return JSON.stringify(value); return String(value); }

export default function AdminSectionPage({ params }: { params: Promise<{ section: string }> }) {
  return <Suspense fallback={<div className="admin-content" aria-busy="true"><div className="admin-panel"><p role="status">Loading workspace data...</p></div></div>}><SectionContent params={params} /></Suspense>;
}

async function SectionContent({ params }: { params: Promise<{ section: string }> }) {
  await connection();
  if (!await getServerUser()) redirect("/account/login");
  const { section } = await params; const config = sections[section]; if (!config) notFound();
  const records = await getAdminSectionRecords(config.collection);
  return <div className="admin-content"><section className="admin-section-intro"><span className="admin-kicker">{String(Object.keys(sections).indexOf(section) + 2).padStart(2, "0")} / OPERATIONS</span><h2>{config.title}</h2><p>{config.description}</p></section><section className="admin-panel admin-record-panel"><div className="admin-panel-heading"><div><span className="admin-kicker">FIRESTORE / {config.collection.toUpperCase()}</span><h3>{records.length ? `${records.length} record${records.length === 1 ? "" : "s"}` : "No records"}</h3></div><span className="admin-readonly-label">SECURE WORKSPACE</span></div>{records.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr>{config.columns.map(([, label]) => <th key={label}>{label}</th>)}</tr></thead><tbody>{records.map((record) => <tr key={record.id}>{config.columns.map(([field]) => <td key={field}>{field === "status" || field === "paymentStatus" || field === "availability" ? <span className="admin-status">{display(record[field])}</span> : display(record[field])}</td>)}</tr>)}</tbody></table></div> : <AdminEmptyState title={`No ${config.title.toLowerCase()} records`} description="This workspace is connected to Firebase and will show records when they are created through authorised business workflows." />}</section></div>;
}
