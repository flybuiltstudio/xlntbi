import companyCarImg from "@/assets/company-car-en.jpg";
import salaryMatrixImg from "@/assets/salary-matrix-en.jpg";
import { DashboardPromo } from "@/components/dashboard/DashboardPromo";
import taxMatrixImg from "@/assets/adomatrix-card-en.jpg";
import wealthTaxImg from "@/assets/wealth-tax-en.jpg";
import netSalaryImg from "@/assets/net-salary-en.jpg";
import { createFileRoute, Link } from "@tanstack/react-router";
import invoiceDatesImg from "@/assets/kalkulator-invoice-dates.jpg";
import salaryTestImg from "@/assets/kalkulator-salary-test.jpg";
import incomeTaxImg from "@/assets/kalkulator-income-tax.jpg";
import flatRateTaxImg from "@/assets/kalkulator-flat-rate-tax.jpg";
import kataComparisonImg from "@/assets/kata-flat-rate-tax-comparison-en.jpg.asset.json";
import fallbackImg from "@/assets/kalkulator-invoice-dates.jpg";
import { PageHero } from "@/components/PageHero";
import { buildHead } from "@/lib/i18n/head";
import { customCalculatorImageUrl } from "@/lib/custom-calculators";
import { getCalculatorCards } from "@/lib/custom-calculators.functions";

const TITLE = "Calculators: invoice dates, salary, tax | EXCELlent Business Intelligence";
const DESCRIPTION =
  "Free online calculators for invoice dates, salary, personal income tax and flat-rate taxation, based on the rules in force in Hungary.";

export const Route = createFileRoute("/en/calculators/")({
  loader: () => getCalculatorCards({ data: { lang: "en" } }),
  head: () =>
    buildHead({ huPath: "/kalkulatorok", lang: "en", title: TITLE, description: DESCRIPTION }),
  component: EnglishCalculators,
});

// Screenshot cards whose headline sits at the top of the image.
const TOP_ALIGNED = new Set(["adomatrix", "cegauto-adoelony", "ber-matrix"]);

const staticImages: Record<string, string> = {
  "cegauto-adoelony": companyCarImg,
  "ber-matrix": salaryMatrixImg,
  vagyonado: wealthTaxImg,
  adomatrix: taxMatrixImg,
  "szamla-datumok": invoiceDatesImg,
  berteszt: salaryTestImg,
  "netto-ber": netSalaryImg,
  atalanyado: flatRateTaxImg,
  jovedelemado: incomeTaxImg,
  "kata-atalanyado-osszehasonlito": kataComparisonImg.url,
};

function EnglishCalculators() {
  const { cards } = Route.useLoaderData();
  return (
    <>
      <PageHero>
        <h1 className="text-3xl font-bold text-primary-foreground md:text-4xl">Calculators</h1>
      </PageHero>
      <DashboardPromo lang="en" />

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
                    : customCalculatorImageUrl(card.key, "en")
                }
                alt={`${card.name} calculator`}
                loading="lazy"
                onError={(e) => {
                  // Missing asset: fall back to a neutral placeholder instead of a broken image.
                  const img = e.currentTarget;
                  if (img.dataset['fallback']) return;
                  img.dataset['fallback'] = "1";
                  img.src = fallbackImg;
                }}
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
