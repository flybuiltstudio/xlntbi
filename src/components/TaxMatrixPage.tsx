import { useRouterState } from "@tanstack/react-router";
import { TaxMatrix } from "./TaxMatrix";
import { PageHero } from "./PageHero";

export function TaxMatrixPage({ lang, year }: { lang: "hu" | "en"; year: number }) {
  const navigationKey = useRouterState({ select: (state) => state.location.state.__TSR_key });
  const en = lang === "en";
  return (
    <>
      <div className="xlnt-matrix-intro">
        <PageHero>
          <h1 className="text-3xl font-bold text-primary-foreground md:text-4xl">
            {en ? "Income Tax Matrix" : "Jövedelem adó mátrix"} {year}
          </h1>
        </PageHero>
      </div>
      <div className="mx-auto max-w-7xl px-4 pt-7 pb-14 md:pt-8 md:pb-16">
        <TaxMatrix key={`${lang}-${year}-${navigationKey}`} lang={lang} year={year} />
        <p className="xlnt-matrix-intro mt-6 text-xs text-muted-foreground">
          {en
            ? "Indicative estimate; consult your accountant before making tax decisions."
            : "Tájékoztató becslés; adózási döntés előtt egyeztess könyvelőddel."}
        </p>
      </div>
    </>
  );
}
