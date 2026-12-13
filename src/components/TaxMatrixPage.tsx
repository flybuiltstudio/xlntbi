import { Link, useRouterState } from "@tanstack/react-router";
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
            {en ? "XLNT Tax Matrix" : "XLNT AdóMátrix"} {year}
          </h1>
        </PageHero>
      </div>
      <div className="mx-auto max-w-7xl px-4 pt-7 pb-14 md:pt-8 md:pb-16">
        <div className="xlnt-matrix-intro mb-5 flex flex-wrap items-start justify-between gap-3 text-sm text-muted-foreground">
          <p className="max-w-3xl">
            {en
              ? `This calculator uses the ${year} version. New tax-year rules switch on at Budapest midnight on 1 January once that year's version has been prepared. If unavailable, the last prepared version remains active.`
              : `Ez a kalkulátor a ${year}-es változattal számol. Az előre elkészített új adóévi változat január 1-jén, budapesti idő szerint éjfélkor lép életbe. Ha még nincs új változat, az utolsó elkészített verzió marad aktív.`}
          </p>
          <Link
            to={en ? "/kalkulatorok/adomatrix" : "/en/calculators/tax-matrix"}
            className="font-semibold text-primary underline"
          >
            {en ? "Magyar" : "English"}
          </Link>
        </div>
        <TaxMatrix key={`${lang}-${year}-${navigationKey}`} lang={lang} year={year} />
        <p className="xlnt-matrix-intro mt-6 text-xs text-muted-foreground">
          {en ? "Calculation and layout reference: " : "Számítási és elrendezési minta: "}
          <a
            href="https://fairconto.hu/fairconto-adomatrix-2027/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            FairConto AdóMátrix 2027
          </a>
          .{" "}
          {en
            ? "Indicative estimate; consult your accountant before making tax decisions."
            : "Tájékoztató becslés; adózási döntés előtt egyeztess könyvelőddel."}
        </p>
      </div>
    </>
  );
}
