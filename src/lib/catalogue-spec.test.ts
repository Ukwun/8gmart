import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { allSuppliedCatalogueDrafts, beautyPersonalCareCatalogue, homeCleaningCatalogue, kitchenPreparationCatalogue, mensGroomingCatalogue } from "./catalogue-spec";

describe("supplied catalogue", () => {
  it("contains the supplied records with unique IDs and names", () => {
    assert.equal(homeCleaningCatalogue.length, 9);
    assert.equal(beautyPersonalCareCatalogue.length, 13);
    assert.equal(kitchenPreparationCatalogue.length, 12);
    assert.equal(mensGroomingCatalogue.length, 13);
    assert.equal(allSuppliedCatalogueDrafts.length, 47);
    assert.equal(new Set(allSuppliedCatalogueDrafts.map((product) => product.id)).size, 47);
    assert.deepEqual(homeCleaningCatalogue.map((product) => product.id), ["HC001", "HC002", "HC003", "HC004", "HC005", "HC006", "HC007", "HC008", "HC009"]);
    assert.deepEqual(beautyPersonalCareCatalogue.map((product) => product.id), ["BP001", "BP002", "BP003", "BP004", "BP005", "BP006", "BP007", "BP008", "BP009", "BP010", "BP011", "BP012", "BP013"]);
    assert.deepEqual(kitchenPreparationCatalogue.map((product) => product.id), ["KP001", "KP002", "KP003", "KP004", "KP005", "KP006", "KP007", "KP008", "KP009", "KP010", "KP011", "KP012"]);
    assert.deepEqual(mensGroomingCatalogue.map((product) => product.id), ["MG001", "MG002", "MG003", "MG004", "MG005", "MG006", "MG007", "MG008", "MG009", "MG010", "MG011", "MG012", "MG013"]);
    assert.equal(allSuppliedCatalogueDrafts.every((product) => product.status === "DRAFT"), true);
  });

  it("does not invent prices or inventory", () => {
    assert.equal(allSuppliedCatalogueDrafts.every((product) => product.priceKobo === null && product.inventoryQuantity === null), true);
  });

  it("keeps the home cleaning bundle linked to existing component IDs", () => {
    const bundle = homeCleaningCatalogue.find((product) => product.id === "HC009");
    assert.deepEqual(bundle?.packageContents, ["HC001", "HC003", "HC004", "HC005", "HC006", "HC007"]);
    assert.deepEqual(bundle?.variants.map((variant) => variant.name), ["Basic Cleaning Kit", "Complete Cleaning Kit"]);
  });

  it("keeps the beauty bundle linked to existing component IDs", () => {
    const bundle = beautyPersonalCareCatalogue.find((product) => product.id === "BP013");
    assert.deepEqual(bundle?.packageContents, ["BP001", "BP002", "BP003", "BP004", "BP005", "BP006", "BP009", "BP010", "BP011"]);
    assert.deepEqual(bundle?.variants.map((variant) => variant.name), ["Essential Care Bundle", "Complete Care Bundle"]);
  });

  it("keeps the kitchen bundle linked to existing component IDs", () => {
    const bundle = kitchenPreparationCatalogue.find((product) => product.id === "KP012");
    assert.deepEqual(bundle?.packageContents, ["KP001", "KP002", "KP003", "KP004", "KP006", "KP007", "KP008", "KP009", "KP010", "KP011"]);
    assert.deepEqual(bundle?.variants.map((variant) => variant.name), ["Essential Kitchen Bundle", "Complete Kitchen Bundle"]);
  });

  it("keeps the men's grooming bundle linked to existing component IDs", () => {
    const bundle = mensGroomingCatalogue.find((product) => product.id === "MG013");
    assert.deepEqual(bundle?.packageContents, ["MG001", "MG002", "MG003", "MG004", "MG005", "MG006", "MG007", "MG008", "MG009", "MG010", "MG011", "MG012"]);
    assert.deepEqual(bundle?.variants.map((variant) => variant.name), ["Essential Grooming Kit", "Complete Grooming Kit"]);
  });
});
