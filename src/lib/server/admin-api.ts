import "server-only";
import { getAdminRole, getServerUser } from "./authorization";
import type { UserRole } from "@/lib/firebase/types";

export async function getAdminApiContext(roles: UserRole[] = ["owner", "admin", "operations", "finance", "support"]) { const user = await getServerUser(); if (!user) return null; const role = await getAdminRole(user.uid); if (!role || !roles.includes(role)) return null; return { user, role }; }
