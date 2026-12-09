import { DashboardPromo } from "@/components/dashboard/DashboardPromo";
import { DesktopVideo } from "@/components/DesktopVideo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { handleHwidDownload } from "@/lib/hwid-download";
import kalkulatorImg from "@/assets/online-kalkulator.jpg";
import { aamText } from "@/lib/aam";
import { priceFrom, formatPrice } from "@/lib/products";
import { productSummaryEn } from "@/lib/products-en";
import { englishProductName } from "@/lib/product-overrides";
import { applyPlacements, categoryProducts, getCategory } from "@/lib/product-categories";
import { getProductPlacements } from "@/lib/product-placements.functions";
import heroVideo from "@/assets/termekek-hero.mp4.asset.json";
import { PageHero } from "@/components/PageHero";
import { buildHead } from "@/lib/i18n/head";
import pcloudLogo from "@/assets/pcloud-logo.jpg.asset.json";

const TITLE = "Products: bookkeeping and NAV helper tools | EXCELlent Business Intelligence";
const DESCRIPTION =
  "Excel and XML based helper tools for accountants and entrepreneurs: NAV data reporting, payroll, bank conversion and other automated tools.";
const OG_IMAGE = "https://xlntbi.hu/og/termekek.jpg";

export const Route = createFileRoute("/en/products")({
  validateSearch: (search: Record<string, unknown>): { category?: string | undefined } => {
    const raw = search["category"];
    return { category: typeof raw === "string" && getCategory(raw) ? raw : undefined };
  },
  loader: () => getProductPlacements(),
  head: () =>
    buildHead({
      huPath: "/termekeim",
      lang: "en",
      title: TITLE,
      description: DESCRIPTION,
      ogImage: OG_IMAGE,
    }),
  component: EnglishProducts,
});

const features = [
  "Payroll and bookkeeping helper tools",
  "Reporting helper tools",
  "Digital solutions for preparing financial statements, including complex macros",
  "Tax calculation and local business tax helper programs",
  "Bank statement processing and transfer helper tools",
];

/** Smooth in-page scroll for the same-route anchor buttons. */
function scrollToSection(event: { preventDefault: () => void }, id: string) {
  event.preventDefault();
  const target = document.getElementById(id);
  if (!target) return;
  target.scrollIntoView({ behavior: "smooth", block: "start" });
  window.history.replaceState(null, "", `${window.location.pathname}#${id}`);
}

function EnglishProducts() {
  const { category: openKey } = Route.useSearch();
  const { placements, categoryOrder } = Route.useLoaderData();
  const categories = applyPlacements(placements, categoryOrder);
  const open = getCategory(openKey, categories);

  /** Scroll to the first row of actual products after a category opens. */
  useEffect(() => {
    if (!openKey) return;
    const target = document.getElementById("category-products");
    if (!target) return;
    window.requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [openKey]);

  const gridRef = useRef<HTMLDivElement | null>(null);
  const [flashed, setFlashed] = useState(false);
  useEffect(() => {
    if (flashed) return;
    const node = gridRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setFlashed(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [flashed]);

  return (
    <div>
      <PageHero>
        <h1 className="text-3xl font-bold leading-tight text-primary-foreground md:text-4xl">
          Products
        </h1>
      </PageHero>
      <DashboardPromo lang="en" />

      <section className="mx-auto max-w-6xl px-4 pt-7 pb-10 md:pt-8 md:pb-12">
        <div className="grid items-start gap-10 md:grid-cols-2">
          <div>
            <p className="text-base leading-relaxed text-muted-foreground">
              On this page you will find my own products, developed for real-life use. They are made
              for accountants, accounting firms, tax professionals and finance teams.
            </p>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Some of the products are modern digitalisation and automation solutions, others are
              online calculators or digital helper programs, in some cases with complex macros. What
              they have in common is that they give a fast, usable answer to a real professional
              problem.
            </p>

            <div className="mt-8">
              <h2 className="text-xl font-bold text-foreground">What will you find here?</h2>
              <ul className="mt-4 space-y-3">
                {features.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm font-medium text-foreground">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            <Link
              to="/en/products"
              hash="products-top"
              onClick={(e) => scrollToSection(e, "products-top")}
              className="attention-pulse mt-6 inline-flex items-center rounded-md px-6 py-3 text-sm font-semibold"
            >
              View the products
            </Link>
            <div className="mt-6 text-sm font-semibold leading-relaxed text-orange-600 dark:text-orange-500">
              <p>Would you like to try a DEMO version?</p>
              <p>
                To issue the DEMO license code I need the{' '}
                <a
                  href="/api/public/hwid-download"
                  onClick={(e) => { e.preventDefault(); handleHwidDownload("en"); }}
                  className="font-bold text-red-600 underline italic hover:text-red-600 focus:text-red-600 dark:text-red-500 dark:hover:text-red-500"
                >
                  unique machine identifier (HWID)
                </a>{' '}
                of the computer you want to run the program on.
              </p>
              <p>
                Click the „Download machine identifier viewer” button, run the downloaded small program,
                then copy the identifier it shows.
              </p>
              <p>
                Send me the identifier via the Request a consultation page, together with the name
                of the product you would like to try and how many days you need for testing.
              </p>
              <p>The DEMO contains the full program; only its usage period is limited.</p>
            </div>
            <a
              href="/api/public/hwid-download"
              onClick={(e) => { e.preventDefault(); handleHwidDownload("en"); }}
              className="mt-4 inline-flex items-center rounded-md border border-input px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
            >
              Download machine identifier viewer
            </a>
            <div className="mt-6 text-sm font-semibold text-red-600 dark:text-red-500">
              <p>I also develop custom products.</p>
              <p>Get in touch with me through the consultation page.</p>
            </div>
            <Link
              to="/en/consultation"
              className="mt-4 inline-flex items-center rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-brand-dark"
            >
              Request a consultation
            </Link>
          </div>
          <div>
            <DesktopVideo
              src={heroVideo.url}
              poster={kalkulatorImg}
              autoPlay
              muted
              loop
              playsInline
              aria-label="Digital products – atmosphere video"
              className="w-full rounded-xl border border-border object-cover shadow-sm"
            />
            <div className="mt-8">
              <h2 className="text-xl font-bold text-foreground">Why are they good?</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Because they save time, reduce errors and get you to the final result faster.
              </p>
            </div>
            <div className="mt-8 rounded-2xl border border-border/60 bg-muted/40 p-5">
              <p className="text-sm leading-relaxed text-muted-foreground">
                💰 The best cloud storage investment: a one-time fee for lifetime storage! pCloud pays for itself in a few years compared to Google Drive, iCloud and OneDrive. Swiss security, strict GDPR compliance. I use it exclusively and wholeheartedly recommend it. Click the image below and register for FREE!
              </p>
              <a
                href="https://partner.pcloud.com/r/157444"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block"
              >
                <img
                  src={pcloudLogo.url}
                  alt="pCloud – Swiss cloud storage"
                  loading="lazy"
                  className="h-auto w-48"
                />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="products" className="mx-auto max-w-6xl px-4 pb-16 pt-8">
        <div id="products-top" className="h-6 scroll-mt-24 md:h-10" aria-hidden="true" />
        <h2 className="text-2xl font-bold text-foreground">Products available to order</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Choose a category to open the products it contains. The order process is in Hungarian.
        </p>

        <div
          ref={gridRef}
          className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8"
        >
          {categories.map((category, catIndex) => {
            const isOpen = category.key === openKey;
            const count = categoryProducts(category).length;
            return (
              <Link
                key={category.key}
                to="/en/products"
                search={isOpen ? {} : { category: category.key }}
                hash={isOpen ? "products" : "category-products"}
                aria-current={isOpen ? "true" : undefined}
                style={flashed ? { animationDelay: `${catIndex * 0.12}s` } : undefined}
                className={`group flex flex-col overflow-hidden rounded-lg border bg-card transition-colors ${
                  flashed ? "category-flash " : ""
                }${isOpen ? "border-primary ring-2 ring-primary" : "border-border hover:border-primary"}`}
              >
                <img
                  src={category.image}
                  alt={`${category.titleEn} – category`}
                  loading="lazy"
                  width={512}
                  height={512}
                  className="aspect-square w-full object-cover"
                />
                <span className="px-2 py-2 text-center text-xs font-semibold leading-tight text-foreground">
                  {category.titleEn}
                  <span className="block text-[11px] font-normal text-muted-foreground">
                    {count} products
                  </span>
                </span>
              </Link>
            );
          })}
        </div>

        {open ? (
          <div id="category-products" className="mt-10 scroll-mt-24">
            <h3 className="text-xl font-bold text-foreground">{open.titleEn}</h3>
            {categoryProducts(open).length === 0 ? (
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                Bookkeeping materials, tax guides and practical advice for accountants and
                accounting firms will be published here in PDF format.
              </p>
            ) : null}
            <div id="category-product-list" className="mt-6 grid scroll-mt-24 gap-6 md:grid-cols-2">
              {categoryProducts(open).map((product) => (
                <article
                  key={product.slug}
                  className="flex flex-col overflow-hidden rounded-xl border border-border bg-card"
                >
                  <img
                    src={product.image}
                    alt={`${englishProductName(product.slug) ?? product.name} – illustration`}
                    loading="lazy"
                    className="h-48 w-full object-cover"
                  />
                  <div className="flex flex-1 flex-col p-6">
                    <h4 className="text-lg font-semibold text-foreground">
                      {englishProductName(product.slug) ?? product.name}
                    </h4>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                      {aamText(productSummaryEn(product.slug, product.intro[0] ?? ""))}
                    </p>
                    <p className="mt-4 text-xl font-bold text-foreground">
                      {product.tiers.length > 1
                        ? `from ${formatPrice(priceFrom(product))}`
                        : formatPrice(product.price)}
                    </p>
                    {product.status === "coming_soon" ? (
                      <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Coming soon
                      </p>
                    ) : null}
                    <div className="mt-5 flex flex-wrap gap-3">
                      <Link
                        to="/en/product/$slug"
                        params={{ slug: product.slug }}

                        className="inline-flex items-center rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-brand-dark"
                      >
                        Details
                      </Link>
                      {product.status === "available" ? (
                        <Link
                          to={product.price === 0 ? "/ingyenes-letoltes" : "/megrendeles"}
                          search={product.price === 0 ? { termek: product.slug, lang: "en" as const } : { termek: product.slug }}
                          className="inline-flex items-center rounded-md border border-input px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
                        >
                          {product.price === 0 ? "Free download" : "Order"}
                        </Link>
                      ) : null}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
