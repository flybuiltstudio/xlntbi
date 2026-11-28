import { beforeEach, describe, expect, it } from "vitest";

import type { CustomProductRow } from "./custom-products";
import { applyProductOverrides, englishProductName } from "./product-overrides";
import { getProduct, products } from "./products";
import { PRODUCT_NAME_EN } from "./products-en";

const base: CustomProductRow = {
  slug: "konyvvizsgalat-programcsomag",
  name: "XLNT Könyvvizsgálat programcsomag",
  nameEn: null,
  tagline: null,
  status: "available",
  categoryKey: "riportok-beszamolok",
  position: 10,
  imagePath: null,
  intro: [],
  features: [],
  why: null,
  summary: null,
  metaTitle: null,
  metaDescription: null,
  introEn: [],
  featuresEn: [],
  whyEn: null,
  summaryEn: null,
  metaTitleEn: null,
  metaDescriptionEn: null,
  tiers: [{ id: "licenc", label: "Licenc", price: 1000, note: null }],
  downloadFileName: null,
  downloadStoragePath: null,
  stripeError: null,
  updatedAt: "2026-11-09",
};

const catalog = (row: CustomProductRow) => ({
  content: [],
  prices: [],
  categories: [],
  names: [],
  custom: [row],
});

beforeEach(() => {
  applyProductOverrides({ content: [], prices: [], categories: [], names: [], custom: [] });
});

describe("english product names", () => {
  it("shows the stored English name", () => {
    applyProductOverrides(
      catalog({ ...base, nameEn: "XLNT Statutory audit toolkit" }),
    );
    expect(englishProductName("konyvvizsgalat-programcsomag")).toBe(
      "XLNT Statutory audit toolkit",
    );
  });

  it("falls back to no English name when the field is empty", () => {
    applyProductOverrides(catalog(base));
    expect(englishProductName("konyvvizsgalat-programcsomag")).toBeNull();
  });

  it("treats a blank English name as missing", () => {
    applyProductOverrides(catalog({ ...base, nameEn: "   " }));
    expect(englishProductName("konyvvizsgalat-programcsomag")).toBeNull();
  });

  it("keeps the Hungarian name in the catalog", () => {
    applyProductOverrides(
      catalog({ ...base, nameEn: "XLNT Statutory audit toolkit" }),
    );
    expect(getProduct("konyvvizsgalat-programcsomag")?.name).toBe(
      "XLNT Könyvvizsgálat programcsomag",
    );
  });

  it("returns null for an unknown product", () => {
    applyProductOverrides(catalog(base));
    expect(englishProductName("keszlet-eszlelo")).toBeNull();
  });

  it("provides a branded English name for every bundled product", () => {
    expect(products).toHaveLength(41);
    for (const product of products) {
      expect(PRODUCT_NAME_EN[product.slug], product.slug).toMatch(/^XLNT /);
      expect(englishProductName(product.slug), product.slug).toBe(PRODUCT_NAME_EN[product.slug]);
    }
  });

  it("uses the saved English name of a bundled product without changing Hungarian", () => {
    applyProductOverrides({
      content: [],
      prices: [],
      categories: [],
      custom: [],
      names: [{ slug: "beszamolo", nameEn: "XLNT Annual Accounts Builder" }],
    });
    expect(englishProductName("beszamolo")).toBe("XLNT Annual Accounts Builder");
    expect(getProduct("beszamolo")?.name).toBe("XLNT Beszámoló");
  });

  it("ignores a blank bundled override and keeps the default English name", () => {
    applyProductOverrides({
      content: [],
      prices: [],
      categories: [],
      custom: [],
      names: [{ slug: "beszamolo", nameEn: "   " }],
    });
    expect(englishProductName("beszamolo")).toBe("XLNT Financial Statements");
  });
});
