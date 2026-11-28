import { beforeEach, describe, expect, it } from "vitest";

import type { CustomProductRow } from "./custom-products";
import { applyProductOverrides, englishProductName } from "./product-overrides";
import { getProduct } from "./products";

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
  custom: [row],
});

beforeEach(() => {
  applyProductOverrides({ content: [], prices: [], categories: [], custom: [] });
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

  it("returns null for a product the admin did not create", () => {
    applyProductOverrides(catalog(base));
    expect(englishProductName("keszlet-eszlelo")).toBeNull();
  });
});
