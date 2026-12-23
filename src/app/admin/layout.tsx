import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/server/authorization";
import { AdminShell } from "@/components/admin-dashboard";
import "./admin.css";

export const instant = false;

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <Suspense fallback={<div className="admin-content" aria-busy="true"><div className="admin-panel"><p role="status">Loading secure workspace...</p></div></div>}><AuthenticatedAdminLayout>{children}</AuthenticatedAdminLayout></Suspense>;
}

async function AuthenticatedAdminLayout({ children }: { children: React.ReactNode }) {
  await connection();
  const { user, role } = await requireAdmin();
  return <AdminShell email={user.email ?? "Admin"} role={role}>{children}</AdminShell>;
}
