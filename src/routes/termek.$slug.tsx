import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { ProductDetail } from "@/components/ProductDetail";
import { getProduct, priceFrom, resolveProductSlug } from "@/lib/products";
import { applyPublicProductOverrides } from "@/lib/product-overrides";
import { refreshOverridesForMissingSlug } from "@/lib/product-overrides-query";

export const Route = createFileRoute("/termek/$slug")({
  loader: async ({ params, context }) => {
    // Root beforeLoad has already awaited this snapshot, including dynamic slugs.
    applyPublicProductOverrides(context.productOverrides);
    await refreshOverridesForMissingSlug(context.queryClient, params.slug);
    const canonical = resolveProductSlug(params.slug);
    if (canonical !== params.slug) {
      throw redirect({ to: "/termek/$slug", params: { slug: canonical }, statusCode: 301 });
    }
    const product = getProduct(params.slug);
    if (!product) throw notFound();
    return { product };
  },

  head: ({ loaderData }) => {
    const product = loaderData?.product;
    if (!product) return {};
    const pageUrl = `https://xlntbi.hu/termek/${product.slug}`;
    return {
      meta: [
        { title: product.metaTitle },
        { name: "description", content: product.metaDescription },
        { property: "og:title", content: product.metaTitle },
        { property: "og:description", content: product.metaDescription },
        { property: "og:type", content: "product" },
        { property: "og:url", content: pageUrl },
      { property: "og:locale", content: "hu_HU" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: product.metaTitle },
        { name: "twitter:description", content: product.metaDescription },
      ],
      links: [
        { rel: "canonical", href: pageUrl },
        { rel: "alternate", hrefLang: "hu", href: pageUrl },
        {
          rel: "alternate",
          hrefLang: "en",
          href: `https://xlntbi.hu/en/product/${product.slug}`,
        },
        { rel: "alternate", hrefLang: "x-default", href: pageUrl },
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: product.name,
            description: product.metaDescription,
            image: product.image.startsWith("http")
              ? product.image
              : `https://xlntbi.hu${product.image}`,
            offers: {
              "@type": "Offer",
              url: pageUrl,
              priceCurrency: "HUF",
              price: priceFrom(product),
              availability:
                product.status === "available"
                  ? "https://schema.org/InStock"
                  : "https://schema.org/PreOrder",
            },
          }),
        },
      ],
    };
  },
  component: ProductPage,
});

function ProductPage() {
  const { product } = Route.useLoaderData();
  return <ProductDetail slug={product.slug} h1={product.name} />;
}
