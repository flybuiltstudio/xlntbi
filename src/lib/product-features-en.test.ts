import { describe, expect, it } from "vitest";
import { products } from "./products";
import translations from "./product-features-en.json";
import { productFeaturesEn } from "./products-en";

describe("reviewed English product features", () => {
  it("covers all 33 products and all 242 current feature points", () => {
    expect(Object.keys(translations)).toHaveLength(33);
    let count = 0;
    for (const slug of Object.keys(translations)) {
      const product = products.find((item) => item.slug === slug);
      expect(product, slug).toBeDefined();
      if (!product) throw new Error(`Missing product: ${slug}`);
      const translated = productFeaturesEn(slug, product.features);
      expect(translated, slug).not.toBeNull();
      expect(translated, slug).toHaveLength(product.features.length);
      for (const [index, text] of (translated ?? []).entries()) {
        expect(text, `${slug}: ${index}`).not.toBe(product.features[index]);
      }
      count += translated?.length ?? 0;
    }
    expect(count).toBe(242);
  });

  it("matches the source text even when features are reordered", () => {
    const slug = "nav-online-szamla-letolto";
    const source = Object.keys(translations[slug]);
    const translated = productFeaturesEn(slug, source);
    expect(productFeaturesEn(slug, [...source].reverse())).toEqual(
      [...(translated ?? [])].reverse(),
    );
  });

  it("does not attach an old translation to a new or changed source feature", () => {
    expect(productFeaturesEn("nav-online-szamla-letolto", ["Új funkció"])).toBeNull();
    expect(productFeaturesEn("unknown-product", ["Új funkció"])).toBeNull();
  });
});