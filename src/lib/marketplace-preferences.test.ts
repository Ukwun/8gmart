import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { selectPersonalizedProducts } from "./marketplace-preferences";

describe("selectPersonalizedProducts", () => {
  it("rotates through selected categories instead of favoring the first category", () => {
    const catalogue = [
      { id: "cleaning-1", categorySlug: "cleaning" },
      { id: "cleaning-2", categorySlug: "cleaning" },
      { id: "beauty-1", categorySlug: "beauty" },
      { id: "beauty-2", categorySlug: "beauty" },
    ];

    assert.deepEqual(
      selectPersonalizedProducts(catalogue, ["cleaning", "beauty"]).map((product) => product.id),
      ["cleaning-1", "beauty-1", "cleaning-2", "beauty-2"],
    );
  });

  it("falls back to catalogue items when no selected category has products", () => {
    const catalogue = [
      { id: "cleaning-1", categorySlug: "cleaning" },
      { id: "beauty-1", categorySlug: "beauty" },
    ];

    assert.deepEqual(
      selectPersonalizedProducts(catalogue, ["kitchen"]),
      [{ id: "cleaning-1", categorySlug: "cleaning" }, { id: "beauty-1", categorySlug: "beauty" }],
    );
  });
});
