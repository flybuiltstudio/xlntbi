import { beforeEach, describe, expect, it } from "vitest";

import type { ProductOverrideData } from "./product-overrides";
import {
  applyProductOverrides,
  applyPublicProductOverrides,
  redactProductOverrides,
} from "./product-overrides";
import { getProduct } from "./products";

const privatePath = "sajat-termekek/regression-download/program.exe";
const data: ProductOverrideData = {
  content: [], prices: [], categories: [], names: [],
  custom: [{
    slug: "regression-download", name: "XLNT Test", nameEn: null, tagline: null,
    status: "available", categoryKey: "egyebek", position: 0, imagePath: null,
    intro: [], features: [], why: null, summary: null, metaTitle: null,
    metaDescription: null, introEn: [], featuresEn: [], whyEn: null,
    summaryEn: null, metaTitleEn: null, metaDescriptionEn: null,
    tiers: [{ id: "licenc", label: "Licenc", price: 1000, note: null }],
    downloadFileName: "program.exe", downloadStoragePath: privatePath,
    stripeError: "private Stripe error", updatedAt: "2026-11-09",
  }],
};

beforeEach(() => {
  applyProductOverrides({ content: [], prices: [], custom: [], categories: [], names: [] });
});

describe("public product override reads", () => {
  it("keeps the real download path in the server catalog on cold and repeated page loads", () => {
    applyProductOverrides(data);
    // The browser-facing DTO must never overwrite the worker's catalog.
    applyPublicProductOverrides(redactProductOverrides(data));
    expect(getProduct("regression-download")?.download?.storagePath).toBe(privatePath);
    applyPublicProductOverrides(redactProductOverrides(data));
    expect(getProduct("regression-download")?.download?.storagePath).toBe(privatePath);
  });

  it("never serializes private download paths or Stripe errors to visitors", () => {
    const publicData = redactProductOverrides(data);
    expect(publicData.custom[0]?.downloadStoragePath).toBe("protected");
    expect(publicData.custom[0]?.stripeError).toBeNull();
  });

  it("keeps a download marker for a product that has a file", () => {
    const publicData = redactProductOverrides(data);
    expect(publicData.custom[0]?.downloadStoragePath).toBeTruthy();
    expect(publicData.custom[0]?.downloadFileName).toBe("program.exe");
  });
});
