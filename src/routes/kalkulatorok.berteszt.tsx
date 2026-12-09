import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { EmbeddedCalculator } from "@/components/EmbeddedCalculator";
import { PageHero } from "@/components/PageHero";
import {
  activeCalculatorYear,
  huYear,
  calculatorVersion,
  overrideApplies,
} from "@/lib/calculators/yearly";
import { getCalculatorOverride } from "@/lib/calculator.functions";

const overrideQueryOptions = queryOptions({
  queryKey: ["calculator-override", "berteszt"],
  queryFn: () => getCalculatorOverride({ data: { key: "berteszt" } }),
  staleTime: 60_000,
});


const KEY = "berteszt" as const;
const title = (year: number) => `Bérkalkulátor ${year}, béreszt vállalkozóknak | EXCELlent Business Intelligence`;
const description = (year: number) => `Számold ki gyorsan a bruttó bérből a nettó bért, és fordítva, a ${huYear(year, "adj")} adó- és járulékszabályok szerint.`;
const CANONICAL = "https://xlntbi.hu/kalkulatorok/berteszt";
const OG_IMAGE = "https://xlntbi.hu/og/berteszt.jpg";

export const Route = createFileRoute("/kalkulatorok/berteszt")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(overrideQueryOptions);
    return { year: activeCalculatorYear(KEY) };
  },
  head: ({ loaderData }) => {
    const year = loaderData?.year ?? activeCalculatorYear(KEY);
    const TITLE = title(year);
    const DESCRIPTION = description(year);
    return {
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
      { rel: "alternate", hrefLang: "hu", href: "https://xlntbi.hu/kalkulatorok/berteszt" },
      { rel: "alternate", hrefLang: "en", href: "https://xlntbi.hu/en/calculators/salary-test" },
      { rel: "alternate", hrefLang: "x-default", href: "https://xlntbi.hu/kalkulatorok/berteszt" },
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
                      },
                      {
                              "@type": "ListItem",
                              "position": 3,
                              "name": "Bérkalkulátor",
                              "item": "https://xlntbi.hu/kalkulatorok/berteszt"
                      }
              ]
      }),
      },
    ],
  };
  },
  component: BertesztPage,
});

function BertesztPage() {
  const { data: override } = useSuspenseQuery(overrideQueryOptions);
  const { year } = Route.useLoaderData();
  const bundled = calculatorVersion(KEY, year);
  const active = override && overrideApplies(override.updatedAt, year) ? override : null;
  return (
    <>
      <PageHero>
        <h1 className="text-3xl font-bold text-primary-foreground md:text-4xl">Bérkalkulátor</h1>
      </PageHero>
      <div className="mx-auto max-w-6xl px-4 py-14 md:py-16">
        <p className="max-w-3xl text-base text-muted-foreground">
          Havi bérszámfejtő kalkulátor a {huYear(year, "adj")} szabályok szerint, 30 jogviszonytípusra, a fő
          adóalap- és szocho-kedvezményekkel. A kalkuláció tájékoztató jellegű.
        </p>
        <div className="mt-8">
          <EmbeddedCalculator
            key={active ? active.updatedAt : `${year}-` + "beepitett"}
            html={active?.html ?? bundled.html}
            script={active?.script ?? bundled.script}
          />
        </div>
      </div>
    </>
  );
}
