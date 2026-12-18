import { createFileRoute, Link } from "@tanstack/react-router";
import { MountedCalculator } from "@/components/MountedCalculator";
import { activeCalculatorYear } from "@/lib/calculators/yearly";
import { buildHead } from "@/lib/i18n/head";

export const Route = createFileRoute("/en/calculators/company-car-tax-advantage")({
  loader: () => ({ year: activeCalculatorYear("company-car-tax-advantage") }),
  head: ({ loaderData }) =>
    buildHead({
      huPath: "/kalkulatorok/cegauto-adoelony",
      lang: "en",
      title: `Company car tax advantage calculator ${loaderData?.year ?? activeCalculatorYear("company-car-tax-advantage")} | XLNT BI`,
      description:
        "How much cheaper is running a car through a company than privately in Hungary? Compare company car tax, VAT and financing methods.",
    }),
  component: Page,
  errorComponent: () => (
    <p className="p-8">
      The calculator could not be loaded. <Link to="/en/calculators">Back to calculators</Link>
    </p>
  ),
  notFoundComponent: () => (
    <p className="p-8">
      <Link to="/en/calculators">Back to calculators</Link>
    </p>
  ),
});

function Page() {
  const { year } = Route.useLoaderData();
  return (
    <MountedCalculator
      calculatorKey="company-car-tax-advantage"
      year={year}
      title="Company car tax advantage calculator"
      subtitle="How much cheaper is running a car through a company than privately?"
    />
  );
}
