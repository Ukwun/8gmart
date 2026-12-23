import { collection, doc, getDoc, getDocs, getDocsFromServer, limit, orderBy, query, where } from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase/client";
import type { BundleRecord, Category, ProductRecord } from "@/lib/firebase/types";

const toProduct = (id: string, data: Record<string, unknown>) => ({ id, ...data }) as ProductRecord;

export async function listPublishedProducts(): Promise<ProductRecord[]> {
  const snapshot = await getDocsFromServer(query(collection(getFirebaseDb(), "products"), where("status", "==", "PUBLISHED"), orderBy("updatedAt", "desc")));
  return snapshot.docs.map((item) => toProduct(item.id, item.data()));
}

export async function getPublishedProduct(slug: string): Promise<ProductRecord | null> {
  const snapshot = await getDocs(query(collection(getFirebaseDb(), "products"), where("slug", "==", slug), where("status", "==", "PUBLISHED"), limit(1)));
  return snapshot.empty ? null : toProduct(snapshot.docs[0].id, snapshot.docs[0].data());
}

export async function listPublishedCategories(): Promise<Category[]> {
  const snapshot = await getDocs(query(collection(getFirebaseDb(), "categories"), where("isActive", "==", true), orderBy("sortOrder", "asc")));
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as Category);
}

export async function getBundle(id: string): Promise<BundleRecord | null> {
  const snapshot = await getDoc(doc(getFirebaseDb(), "bundles", id));
  return snapshot.exists() ? ({ id: snapshot.id, ...snapshot.data() } as BundleRecord) : null;
}
