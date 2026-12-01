import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAdminAuth, getAdminDb } from "./firebase-admin";
import type { UserRole } from "@/lib/firebase/types";

export async function getServerUser() {
  const session = (await cookies()).get("8gmart_session")?.value;
  if (!session) return null;
  try { return await getAdminAuth().verifySessionCookie(session, true); } catch { return null; }
}

export async function requireCustomer() { const user = await getServerUser(); if (!user) redirect("/account/login"); return user; }

export async function getAdminRole(uid: string): Promise<UserRole | null> {
  const snapshot = await getAdminDb().doc(`adminUsers/${uid}`).get();
  if (!snapshot.exists || snapshot.data()?.active !== true) return null;
  return snapshot.data()?.role as UserRole;
}

export async function requireAdmin(allowedRoles: UserRole[] = ["owner", "admin", "operations", "finance", "support"]) {
  const user = await getServerUser();
  if (!user) redirect("/account/login");
  const role = await getAdminRole(user.uid);
  if (!role || !allowedRoles.includes(role)) redirect("/");
  return { user, role };
}
