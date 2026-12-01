import { getApps, initializeApp } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

if (process.env.NODE_ENV === "production" || process.env.FIREBASE_SEED_MODE !== "development") {
  throw new Error("Refusing to seed. Set FIREBASE_SEED_MODE=development and do not run in production.");
}

if (!process.env.FIREBASE_USE_EMULATORS || process.env.FIREBASE_USE_EMULATORS !== "true") {
  throw new Error("Refusing to seed a non-emulator environment. Set FIREBASE_USE_EMULATORS=true.");
}

const app = getApps().length ? getApps()[0] : initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID || "demo-8g-mart" });
const db = getFirestore(app);

const samples = [
  { id: "sample-cleaning-kit", name: "Sample Home Cleaning Kit", slug: "sample-home-cleaning-kit", categoryIds: ["home-cleaning"], sourceType: "OWN_INVENTORY", status: "PUBLISHED", availability: "AVAILABLE_ON_DEMAND", description: "Development-only sample record. Replace with approved catalogue data.", tags: ["sample"], defaultPriceKobo: 0, variants: [], images: [] },
  { id: "sample-kitchen-kit", name: "Sample Kitchen Prep Kit", slug: "sample-kitchen-prep-kit", categoryIds: ["kitchen-preparation"], sourceType: "OWN_INVENTORY", status: "PUBLISHED", availability: "AVAILABLE_ON_DEMAND", description: "Development-only sample record. Replace with approved catalogue data.", tags: ["sample"], defaultPriceKobo: 0, variants: [], images: [] },
];

for (const sample of samples) await db.collection("products").doc(sample.id).set({ ...sample, isDevelopmentSample: true, updatedAt: FieldValue.serverTimestamp(), createdAt: FieldValue.serverTimestamp() }, { merge: true });
console.log(`Seeded ${samples.length} clearly labelled development samples into the configured emulator.`);
