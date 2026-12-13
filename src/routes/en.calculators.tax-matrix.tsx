import { createFileRoute, Link } from "@tanstack/react-router";
import { TaxMatrixPage } from "@/components/TaxMatrixPage";
import { activeCalculatorYear } from "@/lib/calculators/yearly";
import { buildHead } from "@/lib/i18n/head";

export const Route = createFileRoute("/en/calculators/tax-matrix")({
  loader: () => ({ year: activeCalculatorYear("tax-matrix") }),
  head: ({ loaderData }) =>
    buildHead({
      huPath: "/kalkulatorok/adomatrix",
      lang: "en",
      title: `Income Tax Matrix ${loaderData?.year ?? activeCalculatorYear("tax-matrix")} | XLNT BI`,
      description:
        "Compare Hungarian KATA, flat-rate tax, entrepreneurial PIT, TAO, KIVA, EKHO and employment. Monthly breakdowns, detailed formulas and PDF export.",
    }),
  component: MatrixPage,
  errorComponent: () => (
    <p className="p-8">
      The calculator could not be loaded. <Link to="/en/calculators">Back to calculators</Link>
    </p>
  ),
  notFoundComponent: () => (
    <p className="p-8">
      Calculator not found. <Link to="/en/calculators">Back to calculators</Link>
    </p>
  ),
});
function MatrixPage() {
  const { year } = Route.useLoaderData();
  return <TaxMatrixPage lang="en" year={year} />;
}
