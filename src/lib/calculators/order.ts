/**
 * Shared ordering model for the calculator listing pages.
 *
 * Both the built-in (static) calculators and the admin-uploaded custom ones
 * live in one list. The saved order is a single array of ids, so the Hungarian
 * and English listings always mirror each other.
 */

export type StaticCalculator = {
  key: string;
  nameHu: string;
  nameEn: string;
  huPath: string;
  enPath: string;
};

export const STATIC_CALCULATORS: readonly StaticCalculator[] = [
  {
    key: "netto-ber",
    nameHu: "Nettó bér",
    nameEn: "Net salary",
    huPath: "/kalkulatorok/netto-ber",
    enPath: "/en/calculators/net-salary",
  },
  {
    key: "szamla-datumok",
    nameHu: "Számla dátumok",
    nameEn: "Invoice dates",
    huPath: "/kalkulatorok/szamla-datumok",
    enPath: "/en/calculators/invoice-dates",
  },
  {
    key: "ber-matrix",
    nameHu: "Bér-mátrix",
    nameEn: "Salary Matrix",
    huPath: "/kalkulatorok/ber-matrix",
    enPath: "/en/calculators/salary-matrix",
  },
  {
    key: "adomatrix",
    nameHu: "Jövedelemadó-mátrix",
    nameEn: "Income Tax Matrix",
    huPath: "/kalkulatorok/adomatrix",
    enPath: "/en/calculators/tax-matrix",
  },
  {
    key: "berteszt",
    nameHu: "Bérteszt",
    nameEn: "Salary test",
    huPath: "/kalkulatorok/berteszt",
    enPath: "/en/calculators/salary-test",
  },
  {
    key: "jovedelemado",
    nameHu: "Jövedelemadó",
    nameEn: "Personal income tax",
    huPath: "/kalkulatorok/jovedelemado",
    enPath: "/en/calculators/income-tax",
  },
  {
    key: "kata-atalanyado-osszehasonlito",
    nameHu: "KATA és Átalányadó összehasonlító",
    nameEn: "KATA and Flat-Rate Tax Comparison",
    huPath: "/kalkulatorok/kata-atalanyado-osszehasonlito",
    enPath: "/en/calculators/kata-flat-rate-tax-comparison",
  },
  {
    key: "atalanyado",
    nameHu: "Átalányadó",
    nameEn: "Flat-rate tax",
    huPath: "/kalkulatorok/atalanyado",
    enPath: "/en/calculators/flat-rate-tax",
  },
  {
    key: "cegauto-adoelony",
    nameHu: "Cégautó adóelőny-kalkulátor",
    nameEn: "Company car tax advantage calculator",
    huPath: "/kalkulatorok/cegauto-adoelony",
    enPath: "/en/calculators/company-car-tax-advantage",
  },
  {
    key: "vagyonado",
    nameHu: "Vagyonadó-kalkulátor",
    nameEn: "Wealth tax calculator",
    huPath: "/kalkulatorok/vagyonado",
    enPath: "/en/calculators/wealth-tax",
  },
] as const;

export const CALCULATOR_ORDER_KEY = "calculator_order";

export function staticCalculatorId(key: string): string {
  return `static:${key}`;
}

export function customCalculatorId(slug: string): string {
  return `custom:${slug}`;
}

export type CalculatorCard = {
  id: string;
  kind: "static" | "custom";
  /** Static key or custom slug. */
  key: string;
  name: string;
  path: string;
};

export type CalculatorOrderRow = {
  id: string;
  kind: "static" | "custom";
  key: string;
  nameHu: string;
  nameEn: string;
};

/**
 * Applies a saved id order to the full set of calculators. Unknown ids are
 * dropped, missing ones are appended in their default order.
 */
export function applyCalculatorOrder<T extends { id: string }>(
  items: readonly T[],
  savedIds: readonly string[],
): T[] {
  const byId = new Map(items.map((item) => [item.id, item]));
  const ordered: T[] = [];
  for (const id of savedIds) {
    const item = byId.get(id);
    if (item) {
      ordered.push(item);
      byId.delete(id);
    }
  }
  for (const item of items) if (byId.has(item.id)) ordered.push(item);
  // The owner's current ordering puts the new wealth calculator after every entry.
  const wealth = ordered.find((item) => item.id === "static:vagyonado");
  return wealth ? [...ordered.filter((item) => item !== wealth), wealth] : ordered;
}
