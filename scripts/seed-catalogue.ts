import { getApps, initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { allSuppliedCatalogueDrafts } from "../src/lib/catalogue-spec";

if (process.env.NODE_ENV === "production" || process.env.FIREBASE_SEED_MODE !== "development") {
  throw new Error("Refusing to seed. Set FIREBASE_SEED_MODE=development.");
}
if (process.env.FIREBASE_USE_EMULATORS !== "true") {
  throw new Error("Refusing to seed a non-emulator environment. Set FIREBASE_USE_EMULATORS=true.");
}

const app = getApps().length ? getApps()[0] : initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID || "demo-8g-mart" });
const db = getFirestore(app);

for (const draft of allSuppliedCatalogueDrafts) {
  const product = {
    id: draft.id,
    sku: draft.sku,
    slug: draft.slug,
    name: draft.name,
    productType: draft.productType,
    shortDescription: draft.shortDescription,
    description: draft.fullDescription,
    fullDescription: draft.fullDescription,
    benefits: draft.benefits,
    features: draft.features,
    uses: draft.uses,
    directions: draft.directions,
    warnings: draft.warnings,
    categoryIds: [draft.categoryId],
    categorySlug: draft.categoryId,
    tags: ["catalogue-draft"],
    sourceType: draft.sourceType,
    status: draft.status,
    availability: draft.availability,
    images: draft.images,
    variants: draft.variants,
    specifications: {
      materials: draft.materials,
      dimensions: draft.dimensions,
      weightGrams: draft.weightGrams,
      colours: draft.colours,
      capacities: null,
      batteryCapacity: null,
      runtime: null,
      ingredients: null,
      packageContents: draft.packageContents,
      verificationStatus: draft.specificationStatus,
      verificationNotes: draft.notes.join(" "),
    },
    defaultPriceKobo: draft.priceKobo,
    specificationStatus: draft.specificationStatus,
    isBundle: draft.id === "HC009",
    isDevelopmentCatalogueDraft: true,
    updatedAt: FieldValue.serverTimestamp(),
    createdAt: FieldValue.serverTimestamp(),
  };
  await db.collection("products").doc(draft.id).set(product, { merge: true });
  for (const variant of draft.variants) {
    await db.collection("productVariants").doc(variant.id).set({ ...variant, productId: draft.id, updatedAt: FieldValue.serverTimestamp(), createdAt: FieldValue.serverTimestamp() }, { merge: true });
  }
}

const bundleComponentsById: Record<string, string[]> = {
  HC009: ["HC001", "HC003", "HC004", "HC005", "HC006", "HC007"],
  BP013: ["BP001", "BP002", "BP003", "BP004", "BP005", "BP006", "BP009", "BP010", "BP011"],
  KP012: ["KP001", "KP002", "KP003", "KP004", "KP006", "KP007", "KP008", "KP009", "KP010", "KP011"],
  MG013: ["MG001", "MG002", "MG003", "MG004", "MG005", "MG006", "MG007", "MG008", "MG009", "MG010", "MG011", "MG012"],
};

for (const [bundleId, componentIds] of Object.entries(bundleComponentsById)) {
  const bundle = allSuppliedCatalogueDrafts.find((draft) => draft.id === bundleId);
  if (!bundle) continue;
  const components = componentIds.map((productId) => ({ productId, variantId: null, quantity: 1 }));
  await db.collection("bundles").doc(bundle.id).set({ id: bundle.id, sku: bundle.sku, slug: bundle.slug, name: bundle.name, description: bundle.fullDescription, components, componentVariantIds: [], variants: bundle.variants, status: bundle.status, priceKobo: bundle.priceKobo, isDevelopmentCatalogueDraft: true, updatedAt: FieldValue.serverTimestamp(), createdAt: FieldValue.serverTimestamp() }, { merge: true });
  for (const component of components) {
    await db.collection("bundleComponents").doc(`${bundle.id}_${component.productId}`).set({ bundleId: bundle.id, ...component, updatedAt: FieldValue.serverTimestamp(), createdAt: FieldValue.serverTimestamp() }, { merge: true });
  }
}

console.log(`Seeded ${allSuppliedCatalogueDrafts.length} supplied catalogue drafts into the configured emulator. No prices or stock quantities were created.`);
