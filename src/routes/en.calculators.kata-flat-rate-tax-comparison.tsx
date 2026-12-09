import { createFileRoute } from "@tanstack/react-router";
import { EmbeddedCalculator } from "@/components/EmbeddedCalculator";
import { PageHero } from "@/components/PageHero";
import { activeCalculatorYear, calculatorVersion } from "@/lib/calculators/yearly";

const KEY = "kata-flat-rate-tax-comparison" as const;
const title = (year: number) => `KATA and Flat-Rate Tax Comparison ${year} | EXCELlent Business Intelligence`;
const description = (year: number) =>
  `Compare the expected ${year} tax burden under KATA and Hungarian flat-rate taxation based on your business revenue and status.`;
const CANONICAL = "https://xlntbi.hu/en/calculators/kata-flat-rate-tax-comparison";
const HU_URL = "https://xlntbi.hu/kalkulatorok/kata-atalanyado-osszehasonlito";

export const Route = createFileRoute("/en/calculators/kata-flat-rate-tax-comparison")({
  loader: () => ({ year: activeCalculatorYear(KEY) }),
  head: ({ loaderData }) => {
    const year = loaderData?.year ?? activeCalculatorYear(KEY);
    const TITLE = title(year);
    const DESCRIPTION = description(year);
    return ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: CANONICAL },
      { property: "og:locale", content: "en_US" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
    links: [
      { rel: "canonical", href: CANONICAL },
      { rel: "alternate", hrefLang: "en", href: CANONICAL },
      { rel: "alternate", hrefLang: "hu", href: HU_URL },
      { rel: "alternate", hrefLang: "x-default", href: HU_URL },
    ],
    });
  },
  component: KataComparisonPage,
});

function KataComparisonPage() {
  const { year } = Route.useLoaderData();
  const { html, script } = calculatorVersion(KEY, year);
  return (
    <>
      <PageHero>
        <h1 className="text-3xl font-bold text-primary-foreground md:text-4xl">
          KATA and Flat-Rate Tax Comparison {year}
        </h1>
      </PageHero>
      <div className="mx-auto max-w-6xl px-4 pt-7 pb-14 md:pt-8 md:pb-16">
        <EmbeddedCalculator key={year} html={html} script={script} />
      </div>
    </>
  );
}