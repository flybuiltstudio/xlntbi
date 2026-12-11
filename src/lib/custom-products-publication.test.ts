import { describe, expect, it } from "vitest";
import product from "../../.lovable/product-drafts/ai-jeloles-kereso.json";
import { customPriceId } from "./custom-products";

describe("Approved AI marker finder product", () => {
  it("uses the confirmed English name", () => {
    expect(product.name_en).toBe("XLNT AI Marker Finder");
  });

  it("prices the single-computer annual licence at 7900 HUF", () => {
    expect(product.tiers.find((tier) => tier.id === "egy-gep-eves")?.price).toBe(7900);
    expect(customPriceId(product.slug, "egy-gep-eves")).toBe("ai_jeloles_kereso_egy_gep_eves");
  });

  it("prices the office annual licence at 29900 HUF", () => {
    expect(product.tiers.find((tier) => tier.id === "irodai-eves")?.price).toBe(29900);
    expect(customPriceId(product.slug, "irodai-eves")).toBe("ai_jeloles_kereso_irodai_eves");
  });

  it("places the product after the bundled items in the Others category", () => {
    expect(product.category_key).toBe("egyebek");
    expect(product.position).toBe(1000000);
  });
});