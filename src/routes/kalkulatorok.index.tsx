import companyCarImg from "@/assets/company-car-hu.jpg";
import salaryMatrixImg from "@/assets/salary-matrix-hu.jpg";
import { DashboardPromo } from "@/components/dashboard/DashboardPromo";
import taxMatrixImg from "@/assets/adomatrix-card-hu.jpg";
import wealthTaxImg from "@/assets/wealth-tax-hu.jpg";
import netSalaryImg from "@/assets/net-salary-hu.jpg";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "@/components/PageHero";
import bertesztImg from "@/assets/berteszt.jpg";
import jovedelemadoImg from "@/assets/kalkulator-jovedelemado.jpg";
import szamlaDatumokImg from "@/assets/kalkulator-szamla-datumok.jpg";
import atalanyadoImg from "@/assets/kalkulator-atalanyado.jpg";
import kataComparisonImg from "@/assets/kata-atalanyado-osszehasonlito-hu.jpg.asset.json";
import { customCalculatorImageUrl } from "@/lib/custom-calculators";
import { getCalculatorCards } from "@/lib/custom-calculators.functions";


const TITLE = "Kalkulátorok: adó, bér és számla dátum számítás | EXCELlent Business Intelligence";
const DESCRIPTION = "Ingyenes online kalkulátorok vállalkozóknak: jövedelemadó, átalányadó, béradók és számla határidők gyors kiszámítása.";
const CANONICAL = "https://xlntbi.hu/kalkulatorok";
const OG_IMAGE = "https://xlntbi.hu/og/online-kalkulator.jpg";

export const Route = createFileRoute("/kalkulatorok/")({
  loader: () => getCalculatorCards({ data: { lang: "hu" } }),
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
      { rel: "alternate", hrefLang: "hu", href: "https://xlntbi.hu/kalkulatorok" },
      { rel: "alternate", hrefLang: "en", href: "https://xlntbi.hu/en/calculators" },
      { rel: "alternate", hrefLang: "x-default", href: "https://xlntbi.hu/kalkulatorok" },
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
                              "name": "Kalkulátorok",
                              "item": "https://xlntbi.hu/kalkulatorok"
                      }
              ]
      }),
      },
    ],
  }),
  component: KalkulatorokPage,
});

// Screenshot cards whose headline sits at the top of the image.
const TOP_ALIGNED = new Set(["adomatrix", "cegauto-adoelony", "ber-matrix"]);

const staticImages: Record<string, string> = {
  "cegauto-adoelony": companyCarImg,
  "ber-matrix": salaryMatrixImg,
  vagyonado: wealthTaxImg,
  adomatrix: taxMatrixImg,
  "szamla-datumok": szamlaDatumokImg,
  berteszt: bertesztImg,
  "netto-ber": netSalaryImg,
  atalanyado: atalanyadoImg,
  jovedelemado: jovedelemadoImg,
  "kata-atalanyado-osszehasonlito": kataComparisonImg.url,
};

function KalkulatorokPage() {
  const { cards } = Route.useLoaderData();
  return (
    <>
      <PageHero>
        <h1 className="text-3xl font-bold text-primary-foreground md:text-4xl">
          Kalkulátorok
        </h1>
      </PageHero>
      <DashboardPromo lang="hu" />

      <div className="mx-auto max-w-6xl px-4 pt-7 pb-14 md:pt-8 md:pb-16">
        <div className="mt-2 grid gap-6 sm:grid-cols-2">
          {cards.map((card) => (
            <Link
              key={card.id}
              to={card.path}
              className="group overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-primary"
            >
              <img
                src={
                  card.kind === "static"
                    ? staticImages[card.key]
                    : customCalculatorImageUrl(card.key, "hu")
                }
                alt={`${card.name} kalkulátor`}
                loading="lazy"
                className={`h-56 w-full object-cover ${TOP_ALIGNED.has(card.key) ? "object-top" : ""}`}
              />
              <h2 className="p-6 text-xl font-semibold text-card-foreground">{card.name}</h2>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
