import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore, type Firestore } from "firebase/firestore";
import { connectStorageEmulator, getStorage, type FirebaseStorage } from "firebase/storage";
import { getFirebasePublicConfig } from "./config";

export function getFirebaseApp(): FirebaseApp {
  const config = getFirebasePublicConfig();
  if (!config) throw new Error("Firebase is not configured. Add the NEXT_PUBLIC_FIREBASE_* values to .env.local.");
  return getApps().length ? getApp() : initializeApp(config);
}

let emulatorsConnected = false;
function isUsingEmulators() { return process.env.NEXT_PUBLIC_FIREBASE_USE_EMULATORS === "true"; }
function connectEmulators(auth: Auth, db: Firestore, storage: FirebaseStorage) {
  if (emulatorsConnected || !isUsingEmulators() || typeof window === "undefined") return;
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
  connectStorageEmulator(storage, "127.0.0.1", 9199);
  emulatorsConnected = true;
}

export function getFirebaseAuth(): Auth { const app = getFirebaseApp(); const auth = getAuth(app); if (typeof window !== "undefined" && isUsingEmulators()) connectEmulators(auth, getFirestore(app), getStorage(app)); return auth; }
export function getFirebaseDb(): Firestore { const app = getFirebaseApp(); const db = getFirestore(app); if (typeof window !== "undefined" && isUsingEmulators()) connectEmulators(getAuth(app), db, getStorage(app)); return db; }
export function getFirebaseStorage(): FirebaseStorage { const app = getFirebaseApp(); const storage = getStorage(app); if (typeof window !== "undefined" && isUsingEmulators()) connectEmulators(getAuth(app), getFirestore(app), storage); return storage; }
