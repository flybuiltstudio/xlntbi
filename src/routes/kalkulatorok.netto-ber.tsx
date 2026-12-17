import { createFileRoute, Link } from "@tanstack/react-router";
import { NetSalary } from "@/components/NetSalary";
import { activeCalculatorYear, huYear } from "@/lib/calculators/yearly";
import { buildHead } from "@/lib/i18n/head";

const KEY = "netto-ber" as const;
export const Route = createFileRoute("/kalkulatorok/netto-ber")({
  loader: () => ({ year: activeCalculatorYear(KEY) }),
  head: ({ loaderData }) => {
    const year = loaderData?.year ?? activeCalculatorYear(KEY);
    return buildHead({
      huPath: "/kalkulatorok/netto-ber",
      lang: "hu",
      title: `Mennyit változik a bérem ${huYear(year, "in")}? | XLNT BI`,
      description: `Bruttó és nettó bér összehasonlítása ${year - 1} és ${year} között, kedvezményekkel, térképpel és PDF-mentéssel. A ${year}-es minimálbér tervezett; a kormányrendelet még nem jelent meg.`,
    });
  },
  component: NetSalaryPage,
  errorComponent: () => (
    <p className="p-8">
      A kalkulátor nem tölthető be. <Link to="/kalkulatorok">Vissza a kalkulátorokhoz</Link>
    </p>
  ),
  notFoundComponent: () => (
    <p className="p-8">
      A kalkulátor nem található. <Link to="/kalkulatorok">Vissza a kalkulátorokhoz</Link>
    </p>
  ),
});
function NetSalaryPage() {
  const { year } = Route.useLoaderData();
  return <NetSalary lang="hu" year={year} />;
}
