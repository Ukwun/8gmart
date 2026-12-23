import "server-only";
import { randomUUID } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "../firebase-admin";
import { supplierService } from "../suppliers/server-service";
import { CheckoutError } from "./errors";
import type { CheckoutAddress, CheckoutLineInput, CheckoutQuote, CheckoutQuoteInput, ResolvedCheckoutLine, ShippingMode } from "./types";

const QUOTE_TTL_MS = 10 * 60 * 1000;
const VALID_STATES = new Set(["FCT", "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara"]);
function assertAddress(address: CheckoutAddress): void { if (!address.firstName?.trim() || !address.lastName?.trim() || !address.address?.trim() || !address.city?.trim() || !VALID_STATES.has(address.state) || !/^\+?[0-9 ()-]{7,20}$/.test(address.phone)) throw new CheckoutError("INVALID_ADDRESS", "Enter a complete Nigerian delivery address."); }
function quantity(value: number): number { if (!Number.isInteger(value) || value < 1 || value > 100) throw new CheckoutError("INVALID_QUANTITY", "Invalid item quantity."); return value; }
function shippingMode(value: unknown): ShippingMode { return value === "CALCULATED" || value === "FIXED" || value === "MANUAL_QUOTE" ? value : "INCLUDED"; }
function priceFrom(data: Record<string, unknown>, variantId?: string): number {
  const variants = Array.isArray(data.variants) ? data.variants as Array<Record<string, unknown>> : [];
  const variant = variantId ? variants.find((item) => item.id === variantId && item.status !== "ARCHIVED") : undefined;
  const price = variant?.priceKobo ?? data.defaultPriceKobo;
  if (typeof price !== "number" || !Number.isInteger(price) || price < 0) throw new CheckoutError("INVALID_PRICE", "This product has no valid configured price.");
  return price;
}
async function getDoc(collection: string, id: string): Promise<Record<string, unknown> & { id: string }> { const snapshot = await getAdminDb().collection(collection).doc(id).get(); if (!snapshot.exists) throw new CheckoutError("UNAVAILABLE_PRODUCT", "A product in your cart is no longer available."); return { id: snapshot.id, ...snapshot.data() } as Record<string, unknown> & { id: string }; }
async function inventoryAvailable(variantId: string, needed: number): Promise<void> { const snapshot = await getAdminDb().collection("inventory").doc(variantId).get(); const available = Number(snapshot.data()?.quantityOnHand ?? 0); if (!snapshot.exists || !Number.isFinite(available) || available < needed) throw new CheckoutError("OUT_OF_STOCK", "One of the items in your cart is no longer available in the requested quantity."); }
async function resolveLine(input: CheckoutLineInput): Promise<ResolvedCheckoutLine[]> {
  const count = quantity(input.quantity); if (!input.productId && !input.bundleId) throw new CheckoutError("INVALID_LINE", "Every cart item must identify a product or bundle.");
  if (input.bundleId) {
    const bundle = await getDoc("bundles", input.bundleId); if (bundle.status !== "PUBLISHED") throw new CheckoutError("UNAVAILABLE_PRODUCT", "This bundle is not available.");
    const components = Array.isArray(bundle.components) ? bundle.components as Array<Record<string, unknown>> : [];
    if (!components.length) throw new CheckoutError("INVALID_BUNDLE", "This bundle has no configured components.");
    const bundlePrice = typeof bundle.priceKobo === "number" ? bundle.priceKobo : null; if (bundlePrice === null) throw new CheckoutError("INVALID_PRICE", "This bundle has no configured selling price.");
    const componentRequirements = components.map((component) => ({ variantId: String(component.variantId ?? ""), quantity: Number(component.quantity ?? 0) })); for (const component of componentRequirements) { if (!component.variantId || !Number.isInteger(component.quantity) || component.quantity < 1) throw new CheckoutError("INVALID_BUNDLE", "This bundle has an invalid component."); if (String(bundle.sourceType ?? "OWN_INVENTORY") === "OWN_INVENTORY") await inventoryAvailable(component.variantId, component.quantity * count); }
    return [{ ...input, quantity: count, name: String(bundle.name ?? bundle.id), sourceType: String(bundle.sourceType ?? "OWN_INVENTORY") as ResolvedCheckoutLine["sourceType"], unitPriceKobo: bundlePrice, lineTotalKobo: bundlePrice * count, componentVariantIds: componentRequirements.map((component) => component.variantId), componentRequirements }];
  }
  const product = await getDoc("products", input.productId!); if (product.status !== "PUBLISHED") throw new CheckoutError("UNAVAILABLE_PRODUCT", "A product in your cart is no longer published.");
  const variantPrice = priceFrom(product, input.variantId); if (input.variantId) { const variants = Array.isArray(product.variants) ? product.variants as Array<Record<string, unknown>> : []; const variant = variants.find((item) => item.id === input.variantId); if (!variant || variant.status !== "ACTIVE" || variant.availability === "OUT_OF_STOCK") throw new CheckoutError("UNAVAILABLE_VARIANT", "A selected product variation is no longer available."); }
  const sourceType = String(product.sourceType ?? "") as ResolvedCheckoutLine["sourceType"];
  if (sourceType === "OWN_INVENTORY") await inventoryAvailable(input.variantId ?? input.productId!, count);
  let supplierProductId: string | undefined; let supplierVariantId: string | undefined;
  if (sourceType === "IMPORTED_ON_DEMAND") {
    const mapping = await getAdminDb().collection("supplierProducts").where("productId", "==", input.productId).limit(1).get(); if (mapping.empty) throw new CheckoutError("SUPPLIER_UNAVAILABLE", "This imported product cannot currently be sourced.");
    const mappingData = mapping.docs[0].data(); supplierProductId = String(mappingData.supplierReference ?? ""); supplierVariantId = input.variantId; const provider = String(mappingData.providerId ?? mappingData.supplierProviderId ?? "") as "1688" | "alibaba" | "temu"; if (!supplierProductId || !provider) throw new CheckoutError("SUPPLIER_UNAVAILABLE", "This imported product is missing sourcing configuration.");
    const availability = await supplierService.checkAvailability(provider, { supplierProductId }); if (!availability.available) throw new CheckoutError("SUPPLIER_UNAVAILABLE", "This imported product is no longer available from the supplier.");
    const snapshot = await supplierService.getProductDetails(provider, { supplierProductId }); if (!snapshot.available) throw new CheckoutError("SUPPLIER_UNAVAILABLE", "This imported product is no longer available from the supplier.");
    const supplierPrice = await supplierService.getSupplierPricing(provider, { supplierProductId, supplierVariantId, quantity: count }); await supplierService.savePriceSnapshot(supplierPrice);
    const exchangeSettings = (await getAdminDb().collection("settings").doc("exchangeRates").get()).data() ?? {}; const rates = (exchangeSettings.rates ?? {}) as Record<string, unknown>; const rate = supplierPrice.price.currency === "NGN" ? 1 : Number(rates[`${supplierPrice.price.currency}_NGN`] ?? rates[supplierPrice.price.currency] ?? 0); if (!Number.isFinite(rate) || rate <= 0) throw new CheckoutError("EXCHANGE_RATE_NOT_CONFIGURED", "Imported pricing cannot be confirmed until an exchange rate is configured.");
    const pricingSettings = (await getAdminDb().collection("settings").doc("pricingRules").get()).data() ?? {}; const markupPercent = typeof pricingSettings.defaultImportedMarkupPercent === "number" ? pricingSettings.defaultImportedMarkupPercent : 20; if (!Number.isFinite(markupPercent) || markupPercent < 0 || markupPercent > 1000) throw new CheckoutError("PRICING_RULE_INVALID", "Imported pricing configuration is invalid."); const refreshedPrice = Math.ceil(supplierPrice.price.amountMinor * rate * (1 + markupPercent / 100)); if (!Number.isInteger(refreshedPrice) || refreshedPrice < 0) throw new CheckoutError("INVALID_PRICE", "The supplier returned an invalid price.");
    return [{ ...input, quantity: count, name: String(product.name ?? product.id), sourceType, unitPriceKobo: refreshedPrice, lineTotalKobo: refreshedPrice * count, landedCostKobo: Math.ceil(supplierPrice.price.amountMinor * rate), supplierProductId, supplierVariantId }];
  }
  return [{ ...input, quantity: count, name: String(product.name ?? product.id), sourceType, unitPriceKobo: variantPrice, lineTotalKobo: variantPrice * count, landedCostKobo: typeof product.landedCostKobo === "number" ? product.landedCostKobo : undefined, supplierProductId, supplierVariantId }];
}
async function shippingFor(lines: ResolvedCheckoutLine[], address: CheckoutAddress): Promise<{ mode: ShippingMode; amount: number }> {
  const productModes = await Promise.all(lines.map(async (line) => { const doc = await getDoc(line.bundleId ? "bundles" : "products", line.bundleId ?? line.productId!); return { mode: shippingMode(doc.shippingMode), fixed: typeof doc.shippingKobo === "number" ? doc.shippingKobo : 0, profileId: typeof doc.shippingProfileId === "string" ? doc.shippingProfileId : undefined }; }));
  if (productModes.some((item) => item.mode === "MANUAL_QUOTE")) throw new CheckoutError("MANUAL_SHIPPING", "Shipping for an item in your cart requires a manual quote.");
  if (productModes.some((item) => item.mode === "CALCULATED")) { const profile = productModes.find((item) => item.profileId)?.profileId; if (!profile) throw new CheckoutError("SHIPPING_NOT_CONFIGURED", "Shipping has not been configured for this order."); const settings = await getAdminDb().collection("settings").doc(`shippingProfile_${profile}`).get(); const data = settings.data() ?? {}; const stateRate = (data.stateRates as Record<string, unknown> | undefined)?.[address.state]; return { mode: "CALCULATED", amount: typeof stateRate === "number" ? stateRate : (typeof data.baseKobo === "number" ? data.baseKobo : 0) + (typeof data.perItemKobo === "number" ? data.perItemKobo * lines.reduce((sum, line) => sum + line.quantity, 0) : 0) }; }
  return { mode: productModes.some((item) => item.mode === "FIXED") ? "FIXED" : "INCLUDED", amount: productModes.reduce((sum, item) => sum + item.fixed, 0) };
}
export async function createCheckoutQuote(customerId: string, input: CheckoutQuoteInput): Promise<CheckoutQuote> {
  assertAddress(input.address); if (!Array.isArray(input.lines) || !input.lines.length || input.lines.length > 50) throw new CheckoutError("EMPTY_CART", "Your cart is empty or too large.");
  const lines = (await Promise.all(input.lines.map(resolveLine))).flat(); const shipping = await shippingFor(lines, input.address); const subtotalKobo = lines.reduce((sum, line) => sum + line.lineTotalKobo, 0); const totalKobo = subtotalKobo + shipping.amount; const quote: CheckoutQuote = { id: randomUUID(), customerId, currency: "NGN", lines, subtotalKobo, shippingKobo: shipping.amount, totalKobo, shippingMode: shipping.mode, expiresAt: new Date(Date.now() + QUOTE_TTL_MS).toISOString(), address: input.address, priceChanged: typeof input.clientTotalKobo === "number" && input.clientTotalKobo !== totalKobo };
  await getAdminDb().collection("checkoutQuotes").doc(quote.id).set({ ...quote, createdAt: FieldValue.serverTimestamp(), status: "OPEN" }); return quote;
}
export async function readOpenQuote(customerId: string, quoteId: string): Promise<CheckoutQuote> { const snapshot = await getAdminDb().collection("checkoutQuotes").doc(quoteId).get(); if (!snapshot.exists || snapshot.data()?.customerId !== customerId) throw new CheckoutError("QUOTE_NOT_FOUND", "Checkout quote not found.", 404); const quote = snapshot.data() as CheckoutQuote; if (snapshot.data()?.status !== "OPEN" || new Date(quote.expiresAt).getTime() <= Date.now()) throw new CheckoutError("QUOTE_EXPIRED", "Your checkout quote has expired. Please review your cart again.", 409); return { ...quote, id: snapshot.id }; }
