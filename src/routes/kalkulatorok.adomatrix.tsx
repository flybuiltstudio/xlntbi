import { createFileRoute, Link } from "@tanstack/react-router";
import { TaxMatrixPage } from "@/components/TaxMatrixPage";
import { activeCalculatorYear } from "@/lib/calculators/yearly";
import { buildHead } from "@/lib/i18n/head";

export const Route = createFileRoute("/kalkulatorok/adomatrix")({
  loader: () => ({ year: activeCalculatorYear("adomatrix") }),
  head: ({ loaderData }) =>
    buildHead({
      huPath: "/kalkulatorok/adomatrix",
      lang: "hu",
      title: `Jövedelem adó mátrix ${loaderData?.year ?? activeCalculatorYear("adomatrix")} | XLNT BI`,
      description:
        "KATA, átalányadó, vállalkozói SZJA, TAO, KIVA, EKHO és munkabér összehasonlítása. Havi bontás, részletes képletek és PDF-mentés.",
    }),
  component: MatrixPage,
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
function MatrixPage() {
  const { year } = Route.useLoaderData();
  return <TaxMatrixPage lang="hu" year={year} />;
}
