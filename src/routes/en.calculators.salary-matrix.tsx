import { createFileRoute, Link } from "@tanstack/react-router";
import { MountedCalculator } from "@/components/MountedCalculator";
import { activeCalculatorYear } from "@/lib/calculators/yearly";
import { buildHead } from "@/lib/i18n/head";

export const Route = createFileRoute("/en/calculators/salary-matrix")({
  loader: () => ({ year: activeCalculatorYear("salary-matrix") }),
  head: ({ loaderData }) =>
    buildHead({
      huPath: "/kalkulatorok/ber-matrix",
      lang: "en",
      title: `Salary Matrix ${loaderData?.year ?? activeCalculatorYear("salary-matrix")} | XLNT BI`,
      description:
        "Monthly net income, contributions and total employment cost in Hungary for 31 legal relationships, with cafeteria benefits and tax allowances.",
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
      calculatorKey="salary-matrix"
      year={year}
      title="Salary Matrix"
      subtitle="Monthly net income, contributions and total employment cost for 31 legal relationships, with cafeteria benefits."
    />
  );
}
