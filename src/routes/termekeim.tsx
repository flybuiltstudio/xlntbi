import { DashboardPromo } from "@/components/dashboard/DashboardPromo";
import { DesktopVideo } from "@/components/DesktopVideo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { handleHwidDownload } from "@/lib/hwid-download";
import kalkulatorImg from "@/assets/online-kalkulator.jpg";
import { aamText } from "@/lib/aam";
import { priceFrom, formatPrice } from "@/lib/products";
import { productSummaryHu } from "@/lib/product-overrides";
import {
  applyPlacements,
  categoryProducts,
  getCategory,
} from "@/lib/product-categories";
import { getProductPlacements } from "@/lib/product-placements.functions";
import heroVideo from "@/assets/termekek-hero.mp4.asset.json";
import { PageHero } from "@/components/PageHero";
import pcloudLogo from "@/assets/pcloud-logo.jpg.asset.json";




const TITLE = "Termékeim: könyvelési és NAV segédprogramok | EXCELlent Business Intelligence";
const DESCRIPTION = "Excel és XML alapú segédprogramok könyvelőknek és vállalkozóknak: NAV adatszolgáltatás, bérszámfejtés, bankkonverzió és más automatizált eszközök.";
const CANONICAL = "https://xlntbi.hu/termekeim";
const OG_IMAGE = "https://xlntbi.hu/og/termekek.jpg";

export const Route = createFileRoute("/termekeim")({
  validateSearch: (search: Record<string, unknown>): { kategoria?: string | undefined } => {
    const raw = search["kategoria"];
    return {
      kategoria: typeof raw === "string" && getCategory(raw) ? raw : undefined,
    };
  },

  loader: () => getProductPlacements(),

  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: CANONICAL },
      { property: "og:locale", content: "hu_HU" },
      { property: "og:image", content: OG_IMAGE },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
      { name: "twitter:image", content: OG_IMAGE },
    ],
    links: [
      { rel: "canonical", href: CANONICAL },
      { rel: "alternate", hrefLang: "hu", href: "https://xlntbi.hu/termekeim" },
      { rel: "alternate", hrefLang: "en", href: "https://xlntbi.hu/en/products" },
      { rel: "alternate", hrefLang: "x-default", href: "https://xlntbi.hu/termekeim" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              "itemListElement": [
                      {
                              "@type": "ListItem",
                              "position": 1,
                              "name": "Főoldal",
                              "item": "https://xlntbi.hu/"
                      },
                      {
                              "@type": "ListItem",
                              "position": 2,
                              "name": "Termékeim",
                              "item": "https://xlntbi.hu/termekeim"
                      }
              ]
      }),
      },
    ],
  }),
  component: TermekeimPage,
});


const features = [
  "Bérszámfejtési és könyvelési segédeszközöket",
  "Riportkészítési segédeszközöket",
  "Beszámolókészítő digitális megoldásokat, akár komplex makrókkal is",
  "Adókalkulációs és iparűzési adóhoz kapcsolódó segédprogramokat",
  "Bank feldolgozás és utaláshoz kapcsolódó segédeszközöket",
];

/** Smooth in-page scroll for the same-route anchor buttons. */
function scrollToSection(event: { preventDefault: () => void }, id: string) {
  event.preventDefault();
  const target = document.getElementById(id);
  if (!target) return;
  target.scrollIntoView({ behavior: "smooth", block: "start" });
  window.history.replaceState(null, "", `${window.location.pathname}#${id}`);
}

function TermekeimPage() {
  const { kategoria: openKey } = Route.useSearch();
  const { placements, categoryOrder } = Route.useLoaderData();
  const categories = applyPlacements(placements, categoryOrder);
  const open = getCategory(openKey, categories);

  /** Scroll to the opened category's heading after a category opens. */
  useEffect(() => {
    if (!openKey) return;
    const target = document.getElementById("kategoria-termekek");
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
          Termékeim
        </h1>
      </PageHero>
      <DashboardPromo lang="hu" />

      <section className="mx-auto max-w-6xl px-4 pt-7 pb-10 md:pt-8 md:pb-12">
        <div className="grid items-start gap-10 md:grid-cols-2">
          <div>
            <p className="text-base leading-relaxed text-muted-foreground">
              Ezen az oldalon saját fejlesztésű, gyakorlatban is használható termékeimet találod.
              Ezek könyvelőknek, könyvelőirodáknak, adózási szakembereknek és pénzügyi csapatoknak
              készültek.
            </p>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              A termékek egy része modern digitalizációs és automatizációs megoldás, más részük
              online kalkulátor vagy digitális segédprogram, akár komplex makrókkal is. Közös bennük,
              hogy valós szakmai problémára adnak gyors, használható megoldást.
            </p>

            <div className="mt-8">
              <h2 className="text-xl font-bold text-foreground">Mit találsz itt?</h2>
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
              to="/termekeim"
              hash="products-top"
              onClick={(e) => scrollToSection(e, "products-top")}
              className="attention-pulse mt-6 inline-flex items-center rounded-md px-6 py-3 text-sm font-semibold"
            >
              Termékek megtekintése
            </Link>
            <div className="mt-6 text-sm font-semibold leading-relaxed text-orange-600 dark:text-orange-500">
              <p>Szeretnél DEMO verziót kipróbálni?</p>
              <p>
                A DEMO licenc kód megadásához szükségem van annak a számítógépnek az{' '}
                <a
                  href="/api/public/hwid-download"
                  onClick={(e) => { e.preventDefault(); handleHwidDownload("hu"); }}
                  className="font-bold text-red-600 underline italic hover:text-red-600 focus:text-red-600 dark:text-red-500 dark:hover:text-red-500"
                >
                  egyedi gépazonosítójára (HWID)
                </a>
                , amelyen a programot használni szeretnéd.
              </p>
              <p>
                Kattints a „Gépazonosító mutató letöltése” gombra, indítsd el a letöltött kis programot,
                majd másold ki a megjelenő azonosítót.
              </p>
              <p>
                A Konzultációt kérek oldal segítségével küldd el nekem az azonosítót, a kipróbálni
                kívánt termék nevével, és azzal, hogy hány napra van szükséged a teszteléshez.
              </p>
              <p>A DEMO a teljes programot tartalmazza, csak a használati ideje korlátozott.</p>
            </div>
            <a
              href="/api/public/hwid-download"
              onClick={(e) => { e.preventDefault(); handleHwidDownload("hu"); }}
              className="mt-4 inline-flex items-center rounded-md border border-input px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
            >
              Gépazonosító mutató letöltése
            </a>
            <div className="mt-6 text-sm font-semibold text-red-600 dark:text-red-500">
              <p>Egyedi termékek fejlesztését is vállalom.</p>
              <p>Vedd fel velem a kapcsolatot a Konzultációt kérek oldal segítségével.</p>
            </div>
            <Link
              to="/konzultacio"
              className="mt-4 inline-flex items-center rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-brand-dark"
            >
              Konzultációt kérek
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
              aria-label="Digitális termékek – hangulatvideó"
              className="w-full rounded-xl border border-border object-cover shadow-sm"
            />
            <div className="mt-8">
              <h2 className="text-xl font-bold text-foreground">Miért jók ezek?</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Mert időt spórolnak, csökkentik a hibákat, és gyorsabban juttatnak el a végső
                eredményhez.
              </p>
            </div>
            <div className="mt-8 rounded-2xl border border-border/60 bg-muted/40 p-5">
              <p className="text-sm leading-relaxed text-muted-foreground">
                💰 A legjobb felhőalapú tárhely befektetés: Egyszeri díj, élethosszig tartó tárhely! A pCloud pár év alatt behozza az árát a Google Drive-val, az iCloud-dal és a OneDrive-val szemben. Svájci biztonság, szigorú GDPR-védelem. Én már csak ezt használom, szívből ajánlom. Kattints az alábbi képre és regisztrálj INGYEN!
              </p>
              <a
                href="https://partner.pcloud.com/r/157444"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block"
              >
                <img
                  src={pcloudLogo.url}
                  alt="pCloud – Svájci felhőalapú tárhely"
                  loading="lazy"
                  className="h-auto w-48"
                />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="megrendelheto-termekek" className="mx-auto max-w-6xl px-4 pb-16 pt-8">
        <div id="products-top" className="h-6 scroll-mt-24 md:h-10" aria-hidden="true" />
        <h2 className="text-2xl font-bold text-foreground">Megrendelhető termékek</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Válassz kategóriát, és megnyílnak az oda tartozó termékek.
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
                to="/termekeim"
                search={isOpen ? {} : { kategoria: category.key }}
                hash={isOpen ? "megrendelheto-termekek" : "kategoria-termekek"}
                aria-current={isOpen ? "true" : undefined}
                style={flashed ? { animationDelay: `${catIndex * 0.12}s` } : undefined}
                className={`group flex flex-col overflow-hidden rounded-lg border bg-card transition-colors ${
                  flashed ? "category-flash " : ""
                }${
                  isOpen
                    ? "border-primary ring-2 ring-primary"
                    : "border-border hover:border-primary"
                }`}
              >
                <img
                  src={category.image}
                  alt={`${category.title} – kategória`}
                  loading="lazy"
                  width={512}
                  height={512}
                  className="aspect-square w-full object-cover"
                />
                <span className="px-2 py-2 text-center text-xs font-semibold leading-tight text-foreground">
                  {category.title}
                  <span className="block text-[11px] font-normal text-muted-foreground">
                    {count} termék
                  </span>
                </span>
              </Link>
            );
          })}
        </div>

        {open ? (
          <div id="kategoria-termekek" className="mt-10 scroll-mt-24">
            <h3 className="text-xl font-bold text-foreground">{open.title}</h3>
            {categoryProducts(open).length === 0 ? (
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                Ebbe a kategóriába hamarosan PDF formátumú könyvelési segédanyagok, adózási
                útmutatók és adótanácsadások, valamint könyvelőknek és könyvelőirodáknak hasznos
                tanácsok kerülnek.
              </p>
            ) : null}
            <div id="kategoria-termeklista" className="mt-6 grid scroll-mt-24 gap-6 md:grid-cols-2">
              {categoryProducts(open).map((product) => (
                <article
                  key={product.slug}
                  className="flex flex-col overflow-hidden rounded-xl border border-border bg-card"
                >
                  <img
                    src={product.image}
                    alt={`${product.name} – illusztráció`}
                    loading="lazy"
                    className="h-48 w-full object-cover"
                  />
                  <div className="flex flex-1 flex-col p-6">
                    <h4 className="text-lg font-semibold text-foreground">{product.name}</h4>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                      {aamText(productSummaryHu(product))}
                    </p>
                    <p className="mt-4 text-xl font-bold text-foreground">
                      {product.tiers.length > 1
                        ? `${formatPrice(priceFrom(product))}-tól`
                        : formatPrice(product.price)}
                    </p>
                    {product.status === "coming_soon" ? (
                      <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Hamarosan
                      </p>
                    ) : null}
                    <div className="mt-5 flex flex-wrap gap-3">
                      <Link
                        to="/termek/$slug"
                        params={{ slug: product.slug }}
                        className="inline-flex items-center rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-brand-dark"
                      >
                        Részletek
                      </Link>
                      {product.status === "available" ? (
                        <Link
                          to={product.price === 0 ? "/ingyenes-letoltes" : "/megrendeles"}
                          search={product.price === 0 ? { termek: product.slug } : { termek: product.slug }}
                          className="inline-flex items-center rounded-md border border-input px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
                        >
                          {product.price === 0 ? "Ingyenes letöltés" : "Megrendelem"}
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

