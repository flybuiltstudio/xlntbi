import { createFileRoute, notFound, redirect } from "@tanstack/react-router";

import { aamText } from "@/lib/aam";
import { getProduct, priceFrom, resolveProductSlug } from "@/lib/products";
import { productFeaturesEn, productSummaryEn } from "@/lib/products-en";
import {
  englishProductContent,
  englishProductMeta,
  englishProductName,
  hungarianProductContent,
} from "@/lib/product-overrides";
import { buildRichContent, buildSimpleRichContent } from "@/lib/product-rich";
import { productScreenshots } from "@/lib/product-rich-images";
import { richConfigFor } from "@/lib/product-rich-configs";
import { RichProductBody } from "@/components/RichProductBody";
import { isKnowledgeProduct } from "@/lib/product-categories";
import { SITE_ORIGIN } from "@/lib/i18n/routes";
import { applyPublicProductOverrides } from "@/lib/product-overrides";
import { refreshOverridesForMissingSlug } from "@/lib/product-overrides-query";

export const Route = createFileRoute("/en/product/$slug")({
  loader: async ({ params, context }) => {
    // Root beforeLoad has already awaited this snapshot, including dynamic slugs.
    applyPublicProductOverrides(context.productOverrides);
    await refreshOverridesForMissingSlug(context.queryClient, params.slug);
    const canonical = resolveProductSlug(params.slug);
    if (canonical !== params.slug) {
      throw redirect({
        to: "/en/product/$slug",
        params: { slug: canonical },
        statusCode: 301,
      });
    }
    const product = getProduct(params.slug);
    if (!product) throw notFound();

    const english = englishProductContent(product.slug);
    const meta = englishProductMeta(product.slug);
    const nameEn = englishProductName(product.slug);
    const richConfig = richConfigFor(product.slug);
    const hungarian = hungarianProductContent(product.slug);
    const huFeatures = hungarian?.features.length ? hungarian.features : product.features;
    const enFeatures = english?.features.length
      ? english.features
      : productFeaturesEn(product.slug, huFeatures);
    const tagline =
      product.slug === "univerzalis-bank-konverter"
        ? "Automatic bank statement converter for accounting firms and businesses"
        : product.slug === "auditxml-ellenorzo-javito"
          ? "Checker and fixer for MKVK AuditXML and NAV invoice data-export XML files"
          : product.slug === "cegkivonat-excel-konverter"
            ? "Company extracts, NAV data sheets and OPTEN documents – in a well-ordered Excel workbook with one click"
            : (product.tagline ?? null);
    const intro = english?.intro.length
      ? english.intro
      : [productSummaryEn(product.slug, product.intro[0] ?? "")];
    const why = english?.why ?? product.why ?? null;
    const rich =
      (richConfig && enFeatures?.length
        ? buildRichContent(richConfig, "en", huFeatures, enFeatures, intro)
        : null) ??
      buildSimpleRichContent({
        lang: "en",
        tagline: tagline ? aamText(tagline) : null,
        intro: intro.map(aamText),
        features: (enFeatures ?? huFeatures).map(aamText),
        why: why ? aamText(why) : null,
        images: productScreenshots(product.slug),
        photo: { src: product.image, alt: `${nameEn ?? product.name} – illustration` },
      });
    return {
      rich,
      tiersEn: richConfig?.tiersEn ?? null,
      slug: product.slug,
      name: nameEn ?? product.name,
      image: product.image,
      status: product.status,
      price: product.price,
      priceFrom: priceFrom(product),
      tiers: product.tiers.map((tier) => ({
        id: tier.id,
        label: product.slug === "univerzalis-bank-konverter"
          ? tier.id === "egyszeri_licenc_1_pc" ? "One-time licence (1 PC)" : "Office licence (unlimited PCs, CLI)"
          : product.slug === "auditxml-ellenorzo-javito" ? "Full licence" : tier.label,
        price: tier.price,
        note: product.slug === "univerzalis-bank-konverter"
          ? tier.id === "egyszeri_licenc_1_pc"
            ? "For individual accountants and micro-businesses. Bound to one computer, with perpetual use of the current version."
            : "For accounting firms: no machine binding, use on unlimited computers. Automated CLI scripts and one year of free updates."
          : product.slug === "auditxml-ellenorzo-javito"
            ? "One-time fee, unlimited use – no monthly or annual costs."
            : tier.note ?? null,
      })),
      metaTitle: meta.title ?? `${nameEn ?? product.name} | XLNTBI`,
      metaDescription:
        meta.description ?? productSummaryEn(product.slug, product.metaDescription).slice(0, 300),
      translated: Boolean(enFeatures?.length),
    };
  },

  head: ({ loaderData, params }) => {
    if (!loaderData) return {};
    const slug = params.slug;
    const enUrl = `${SITE_ORIGIN}/en/product/${slug}`;
    const huUrl = `${SITE_ORIGIN}/termek/${slug}`;
    return {
      meta: [
        { title: loaderData.metaTitle },
        { name: "description", content: loaderData.metaDescription },
        { property: "og:title", content: loaderData.metaTitle },
        { property: "og:description", content: loaderData.metaDescription },
        { property: "og:type", content: "product" },
        { property: "og:url", content: enUrl },
        { property: "og:locale", content: "en_US" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: loaderData.metaTitle },
        { name: "twitter:description", content: loaderData.metaDescription },
      ],
      links: [
        { rel: "canonical", href: enUrl },
        { rel: "alternate", hrefLang: "hu", href: huUrl },
        { rel: "alternate", hrefLang: "en", href: enUrl },
        { rel: "alternate", hrefLang: "x-default", href: huUrl },
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: loaderData.name,
            description: loaderData.metaDescription,
            image: loaderData.image.startsWith("http")
              ? loaderData.image
              : `${SITE_ORIGIN}${loaderData.image}`,
            offers: {
              "@type": "Offer",
              url: enUrl,
              priceCurrency: "HUF",
              price: loaderData.priceFrom,
              availability:
                loaderData.status === "available"
                  ? "https://schema.org/InStock"
                  : "https://schema.org/PreOrder",
            },
          }),
        },
      ],
    };
  },
  component: EnglishProductPage,
});

function EnglishProductPage() {
  const data = Route.useLoaderData();

  return (
    <RichProductBody
      lang="en"
      slug={data.slug}
      name={data.name}
      content={data.rich}
      tiers={data.tiers.map((tier) => ({
        id: tier.id,
        label: data.tiersEn?.[tier.id]?.label ?? aamText(tier.label),
        price: tier.price,
        note: data.tiersEn?.[tier.id]?.note ?? (tier.note ? aamText(tier.note) : null),
      }))}
      available={data.status === "available"}
      price={data.price}
      priceFrom={data.priceFrom}
      fileName={null}
      showDemo={data.price > 0 && !isKnowledgeProduct(data.slug)}
      vatNote="VAT exempt (AAM) – no VAT is added. Digital product, delivered by download."
      free={data.price === 0}
      untranslated={!data.translated}
    />
  );
}
