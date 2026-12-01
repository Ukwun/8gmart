"use client";

import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut, updateProfile, type User } from "firebase/auth";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getFirebaseAuth } from "@/lib/firebase/client";
import { initializeFirebaseAppCheck } from "@/lib/firebase/app-check";
import { isFirebaseConfigured } from "@/lib/firebase/config";
import { createUserProfile } from "@/lib/firebase/repositories/account";

type AuthContextValue = { user: User | null; loading: boolean; configured: boolean; register: (email: string, password: string, displayName: string) => Promise<void>; login: (email: string, password: string) => Promise<void>; logout: () => Promise<void>; };
const AuthContext = createContext<AuthContextValue | null>(null);

async function createSessionCookie(user: User) { const idToken = await user.getIdToken(); const response = await fetch("/api/auth/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken }) }); if (!response.ok) throw new Error("Unable to establish the secure session."); }

export function FirebaseAuthProvider({ children }: { children: React.ReactNode }) {
  const configured = isFirebaseConfigured(); const [user, setUser] = useState<User | null>(null); const [loading, setLoading] = useState(configured);
  useEffect(() => { if (!configured) return; initializeFirebaseAppCheck(); return onAuthStateChanged(getFirebaseAuth(), (nextUser) => { setUser(nextUser); setLoading(false); }); }, [configured]);
  const value = useMemo<AuthContextValue>(() => ({ user, loading, configured, register: async (email, password, displayName) => { const credential = await createUserWithEmailAndPassword(getFirebaseAuth(), email, password); await updateProfile(credential.user, { displayName }); await createUserProfile({ uid: credential.user.uid, email, displayName }); await createSessionCookie(credential.user); setUser(credential.user); }, login: async (email, password) => { const credential = await signInWithEmailAndPassword(getFirebaseAuth(), email, password); await createSessionCookie(credential.user); setUser(credential.user); }, logout: async () => { await fetch("/api/auth/session", { method: "DELETE" }); if (configured) await signOut(getFirebaseAuth()); setUser(null); } }), [configured, loading, user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() { const value = useContext(AuthContext); if (!value) throw new Error("useAuth must be used within FirebaseAuthProvider"); return value; }
