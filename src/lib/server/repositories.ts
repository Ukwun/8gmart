import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "./firebase-admin";
import { collections } from "@/lib/firebase/collections";
import type { ProductRecord, SupplierRecord } from "@/lib/firebase/types";

export async function adminCreateProduct(product: Omit<ProductRecord, "createdAt" | "updatedAt">) {
  const ref = getAdminDb().collection(collections.products).doc(product.id);
  await ref.create({ ...product, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
  return ref.id;
}

export async function adminUpdateProduct(productId: string, patch: Partial<ProductRecord>) {
  await getAdminDb().collection(collections.products).doc(productId).update({ ...patch, updatedAt: FieldValue.serverTimestamp() });
}

export async function adminListSuppliers(): Promise<SupplierRecord[]> {
  const snapshot = await getAdminDb().collection(collections.suppliers).orderBy("name", "asc").get();
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as SupplierRecord);
}

export async function appendAuditLog(input: { actorUid: string; action: string; collection: string; documentId: string; metadata?: Record<string, unknown> }) {
  await getAdminDb().collection(collections.auditLogs).add({ ...input, createdAt: FieldValue.serverTimestamp() });
}
