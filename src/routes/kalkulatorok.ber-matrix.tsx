import { createFileRoute, Link } from "@tanstack/react-router";
import { MountedCalculator } from "@/components/MountedCalculator";
import { activeCalculatorYear } from "@/lib/calculators/yearly";
import { buildHead } from "@/lib/i18n/head";

export const Route = createFileRoute("/kalkulatorok/ber-matrix")({
  loader: () => ({ year: activeCalculatorYear("ber-matrix") }),
  head: ({ loaderData }) =>
    buildHead({
      huPath: "/kalkulatorok/ber-matrix",
      lang: "hu",
      title: `Bér-mátrix ${loaderData?.year ?? activeCalculatorYear("ber-matrix")} | XLNT BI`,
      description:
        "Havi nettó jövedelem, járulékok és teljes foglalkoztatási költség 31 jogviszonyban, cafeteriával és adókedvezményekkel.",
    }),
  component: Page,
  errorComponent: () => (
    <p className="p-8">
      A kalkulátor nem tölthető be. <Link to="/kalkulatorok">Vissza a kalkulátorokhoz</Link>
    </p>
  ),
  notFoundComponent: () => (
    <p className="p-8">
      <Link to="/kalkulatorok">Vissza a kalkulátorokhoz</Link>
    </p>
  ),
});

function Page() {
  const { year } = Route.useLoaderData();
  return (
    <MountedCalculator
      calculatorKey="ber-matrix"
      year={year}
      title="Bér-mátrix"
      subtitle="Havi nettó jövedelem, járulékok és teljes foglalkoztatási költség 31 jogviszonyban, cafeteriával."
    />
  );
}
