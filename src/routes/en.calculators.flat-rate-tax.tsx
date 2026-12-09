import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { EmbeddedCalculator } from "@/components/EmbeddedCalculator";
import { PageHero } from "@/components/PageHero";
import {
  activeCalculatorYear,
  calculatorVersion,
  overrideApplies,
} from "@/lib/calculators/yearly";
import { getCalculatorOverride } from "@/lib/calculator.functions";
import { buildHead } from "@/lib/i18n/head";

const overrideQueryOptions = queryOptions({
  queryKey: ["calculator-override", "atalanyado-en"],
  queryFn: () => getCalculatorOverride({ data: { key: "atalanyado-en" } }),
  staleTime: 60_000,
});

const KEY = "atalanyado-en" as const;
const title = (year: number) => `Flat-rate tax calculator ${year} for sole traders | EXCELlent Business Intelligence`;
const description = (_year: number) => "Calculate the tax and contributions of a flat-rate taxed sole trader based on the Hungarian rules in force.";

export const Route = createFileRoute("/en/calculators/flat-rate-tax")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(overrideQueryOptions);
    return { year: activeCalculatorYear(KEY) };
  },
  head: ({ loaderData }) =>
    buildHead({ huPath: "/kalkulatorok/atalanyado", lang: "en", title: title(loaderData?.year ?? activeCalculatorYear(KEY)), description: description(loaderData?.year ?? activeCalculatorYear(KEY)) }),
  component: CalculatorPage,
});

function CalculatorPage() {
  const { data: override } = useSuspenseQuery(overrideQueryOptions);
  const { year } = Route.useLoaderData();
  const bundled = calculatorVersion(KEY, year);
  const active = override && overrideApplies(override.updatedAt, year) ? override : null;
  return (
    <>
      <PageHero>
        <h1 className="text-3xl font-bold text-primary-foreground md:text-4xl">Flat-rate tax {year}</h1>
      </PageHero>
      <div className="mx-auto max-w-6xl px-4 py-14 md:py-16">
        <p className="max-w-3xl text-base text-muted-foreground">Flat-rate tax calculator for sole traders. The calculation is for information purposes only.</p>
        <div className="mt-8">
          <EmbeddedCalculator
            key={active ? active.updatedAt : `${year}-` + "builtin"}
            html={active?.html ?? bundled.html}
            script={active?.script ?? bundled.script}
          />
        </div>
      </div>
    </>
  );
}
