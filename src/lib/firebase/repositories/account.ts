import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase/client";
import type { CustomerProfile, UserProfile } from "@/lib/firebase/types";

export async function createUserProfile(profile: Pick<UserProfile, "uid" | "email" | "displayName">) {
  await setDoc(doc(getFirebaseDb(), "users", profile.uid), { ...profile, role: "customer", createdAt: serverTimestamp(), updatedAt: serverTimestamp() }, { merge: true });
}

export async function getCustomerProfile(uid: string): Promise<CustomerProfile | null> {
  const snapshot = await getDoc(doc(getFirebaseDb(), "customers", uid));
  return snapshot.exists() ? ({ uid: snapshot.id, ...snapshot.data() } as CustomerProfile) : null;
}

export async function upsertCustomerProfile(uid: string, profile: Partial<Omit<CustomerProfile, "uid" | "createdAt" | "updatedAt">>) {
  await setDoc(doc(getFirebaseDb(), "customers", uid), { ...profile, uid, updatedAt: serverTimestamp() }, { merge: true });
}
