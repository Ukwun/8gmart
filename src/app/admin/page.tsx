import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getAdminDashboardData } from "@/lib/server/admin-dashboard";
import { getServerUser } from "@/lib/server/authorization";

export const instant = false;
import { AdminOverview } from "@/components/admin-dashboard";

export default function AdminPage() {
  return <Suspense fallback={<div className="admin-content" aria-busy="true"><div className="admin-panel"><p role="status">Loading dashboard data...</p></div></div>}><Dashboard /></Suspense>;
}

async function Dashboard() {
  await connection();
  if (!await getServerUser()) redirect("/account/login");
  return <AdminOverview data={await getAdminDashboardData()} />;
}
