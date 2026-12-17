import { createFileRoute, Link } from "@tanstack/react-router";
import { NetSalary } from "@/components/NetSalary";
import { activeCalculatorYear } from "@/lib/calculators/yearly";
import { buildHead } from "@/lib/i18n/head";

const KEY = "net-salary" as const;
export const Route = createFileRoute("/en/calculators/net-salary")({
  loader: () => ({ year: activeCalculatorYear(KEY) }),
  head: ({ loaderData }) => {
    const year = loaderData?.year ?? activeCalculatorYear(KEY);
    return buildHead({
      huPath: "/kalkulatorok/netto-ber",
      lang: "en",
      title: `How will my net salary change in ${year}? | XLNT BI`,
      description: `Compare Hungarian gross and net salary in ${year - 1} and ${year}, with allowances, maps and PDF export. The ${year} minimum wage is planned; the government decree has not yet been published.`,
    });
  },
  component: NetSalaryPage,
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
function NetSalaryPage() {
  const { year } = Route.useLoaderData();
  return <NetSalary lang="en" year={year} />;
}
