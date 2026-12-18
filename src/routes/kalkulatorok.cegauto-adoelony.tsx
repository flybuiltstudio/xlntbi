import { createFileRoute, Link } from "@tanstack/react-router";
import { MountedCalculator } from "@/components/MountedCalculator";
import { activeCalculatorYear } from "@/lib/calculators/yearly";
import { buildHead } from "@/lib/i18n/head";

export const Route = createFileRoute("/kalkulatorok/cegauto-adoelony")({
  loader: () => ({ year: activeCalculatorYear("cegauto-adoelony") }),
  head: ({ loaderData }) =>
    buildHead({
      huPath: "/kalkulatorok/cegauto-adoelony",
      lang: "hu",
      title: `Cégautó adóelőny-kalkulátor ${loaderData?.year ?? activeCalculatorYear("cegauto-adoelony")} | XLNT BI`,
      description:
        "Mennyivel olcsóbb az autóhasználat cégen keresztül, mint magánszemélyként? Cégautóadó, áfa és finanszírozási módok összehasonlítása.",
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
      calculatorKey="cegauto-adoelony"
      year={year}
      title="Cégautó adóelőny-kalkulátor"
      subtitle="Mennyivel olcsóbb az autóhasználat cégen keresztül, mint magánszemélyként?"
    />
  );
}
