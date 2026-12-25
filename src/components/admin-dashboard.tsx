"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/brand-logo";
import type { AdminDashboardData, AdminMetric } from "@/lib/server/admin-dashboard";

const navGroups = [
  { label: "Overview", items: [{ href: "/admin", label: "Dashboard", icon: "01" }] },
  { label: "Commerce", items: [{ href: "/admin/products", label: "Products", icon: "02" }, { href: "/admin/categories", label: "Categories & bundles", icon: "03" }, { href: "/admin/orders", label: "Orders", icon: "04" }, { href: "/admin/customers", label: "Customers", icon: "05" }] },
  { label: "Operations", items: [{ href: "/admin/inventory", label: "Inventory", icon: "06" }, { href: "/admin/suppliers", label: "Suppliers", icon: "07" }, { href: "/admin/sourcing", label: "Product sourcing", icon: "08" }, { href: "/admin/procurement", label: "Procurement queue", icon: "09" }, { href: "/admin/purchase-orders", label: "Purchase orders", icon: "10" }, { href: "/admin/shipments", label: "International shipments", icon: "11" }] },
  { label: "Finance & control", items: [{ href: "/admin/payments", label: "Payments & refunds", icon: "11" }, { href: "/admin/expenses", label: "Expenses", icon: "12" }, { href: "/admin/pricing", label: "Pricing rules", icon: "13" }, { href: "/admin/settings", label: "Settings & access", icon: "14" }] },
];

export function AdminShell({ children, email, role }: { children: React.ReactNode; email: string; role: string }) {
  const pathname = usePathname();
  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <div className="admin-brand" aria-label="8G Mart operations">
        <BrandLogo className="admin-brand-logo" sizes="56px" />
        <span className="admin-brand-copy">Mart<small>OPERATIONS</small></span>
      </div>
      <div className="admin-user"><div className="admin-avatar">{email.slice(0, 1).toUpperCase()}</div><div><strong>{email}</strong><span>{role}</span></div></div>
      <nav className="admin-nav">{navGroups.map((group) => <div className="admin-nav-group" key={group.label}><span className="admin-nav-label">{group.label}</span>{group.items.map((item) => <Link className={pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href)) ? "is-active" : ""} href={item.href} key={item.href}><i>{item.icon}</i>{item.label}</Link>)}</div>)}</nav>
      <Link href="/" className="admin-store-link">← View storefront</Link>
    </aside>
    <main className="admin-main"><header className="admin-topbar"><div><span className="admin-kicker">8G MART / PRIVATE WORKSPACE</span><h1>{pathname === "/admin" ? "Good business starts with a clear view." : navGroups.flatMap((group) => group.items).find((item) => pathname.startsWith(item.href) && item.href !== "/admin")?.label ?? "Operations"}</h1></div><div className="admin-topbar-meta"><span className="status-dot" /> Secure admin session</div></header>{children}</main>
  </div>;
}

function money(valueKobo: number | null): string { return valueKobo === null ? "—" : new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(valueKobo / 100); }
function MetricCard({ metric }: { metric: AdminMetric }) { return <article className={`admin-metric-card ${metric.tone ?? ""}`}><span>{metric.label}</span><strong>{metric.valueKobo === null && metric.count === undefined ? "No data" : metric.valueKobo !== null ? money(metric.valueKobo) : metric.count?.toLocaleString("en-NG")}</strong><small>{metric.note}</small></article>; }

export function AdminOverview({ data }: { data: AdminDashboardData }) {
  return <div className="admin-content"><section className="admin-welcome"><div><span className="admin-kicker">01 / COMMAND CENTRE</span><h2>The numbers behind<br /><em>the next move.</em></h2><p>Monitor real orders, costs, inventory and fulfilment from one private workspace. Values appear here only after they exist in Firebase.</p></div><div className="admin-welcome-note"><span className="admin-live-dot" /> LIVE FROM FIRESTORE<br /><strong>{data.hasBusinessData ? "Operational records detected" : "No business records yet"}</strong></div></section><section className="admin-metrics">{data.metrics.map((metric) => <MetricCard key={metric.label} metric={metric} />)}</section><div className="admin-grid-2"><section className="admin-panel"><div className="admin-panel-heading"><div><span className="admin-kicker">RECENT ACTIVITY</span><h3>Latest orders</h3></div><Link href="/admin/orders">View all →</Link></div>{data.recentOrders.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Status</th><th>Total</th></tr></thead><tbody>{data.recentOrders.map((order) => <tr key={order.id}><td><strong>{String(order.orderNumber ?? order.id.slice(0, 8))}</strong></td><td>{String(order.customerName ?? order.customerEmail ?? "Customer record")}</td><td><span className="admin-status">{String(order.status ?? "UNSPECIFIED")}</span></td><td>{money(typeof order.totalKobo === "number" ? order.totalKobo : null)}</td></tr>)}</tbody></table></div> : <AdminEmptyState title="No orders yet" description="Verified customer orders will appear here once they are recorded." />}</section><section className="admin-panel"><div className="admin-panel-heading"><div><span className="admin-kicker">WORK QUEUE</span><h3>Areas to review</h3></div></div><div className="admin-queue">{[{ href: "/admin/inventory", label: "Inventory", key: "inventory", text: "Review stock valuation and movements" }, { href: "/admin/purchase-orders", label: "Purchase orders", key: "purchaseOrders", text: "Track supplier procurement" }, { href: "/admin/shipments", label: "Shipments", key: "shipments", text: "Update international fulfilment" }, { href: "/admin/audit-logs", label: "Audit history", key: "auditLogs", text: "Review critical record changes" }].map((item) => <Link href={item.href} className="admin-queue-item" key={item.key}><span><b>{item.label}</b><small>{data.collections[item.key] === 0 ? "No records" : `${data.collections[item.key] ?? "—"} recorded`}</small></span><i>→</i></Link>)}</div></section></div><p className="admin-data-note">Contribution is an estimate based only on recorded sales, supplier costs, shipping, refunds and expenses. It is not a statutory profit figure.</p></div>;
}

export function AdminEmptyState({ title, description }: { title: string; description: string }) { return <div className="admin-empty"><div className="admin-empty-mark">○</div><h3>{title}</h3><p>{description}</p></div>; }
