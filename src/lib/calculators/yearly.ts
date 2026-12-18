import * as berteszt2026 from "./berteszt";
import * as berteszt2027 from "./berteszt-2027";
import * as bertesztEn2026 from "./berteszt-en";
import * as bertesztEn2027 from "./berteszt-en-2027";
import * as jovedelemado2026 from "./jovedelemado";
import * as jovedelemado2027 from "./jovedelemado-2027";
import * as jovedelemadoEn2026 from "./jovedelemado-en";
import * as jovedelemadoEn2027 from "./jovedelemado-en-2027";
import * as atalanyado2026 from "./atalanyado-2026";
import * as atalanyadoEn2026 from "./atalanyado-en-2026";
import * as kata2026 from "./kata-atalanyado-osszehasonlito-2026";
import * as atalanyado2027 from "./atalanyado";
import * as atalanyadoEn2027 from "./atalanyado-en";
import * as kata2027 from "./kata-atalanyado-osszehasonlito";
import { adomatrixHu2027, adomatrixEn2027 } from "./adomatrix";
import { netSalaryHu2027, netSalaryEn2027 } from "./netto-ber";

import { wealthTaxHu2026, wealthTaxEn2026 } from "./vagyonado";
import { companyCarHu2027, companyCarEn2027 } from "./cegauto";
import { salaryMatrixHu2027, salaryMatrixEn2027 } from "./ber-matrix";

type Version = { html: string; script: string; mount?: (host: HTMLElement) => () => void };

/**
 * Tax-year versions of the year-dependent calculators. A new year's rules go
 * live only once its version is added here: until then the latest earlier
 * version keeps running (and its year stays in titles and texts).
 */
export const YEARLY_CALCULATORS = {
  "cegauto-adoelony": { 2027: companyCarHu2027 },
  "company-car-tax-advantage": { 2027: companyCarEn2027 },
  "ber-matrix": { 2027: salaryMatrixHu2027 },
  "salary-matrix": { 2027: salaryMatrixEn2027 },
  vagyonado: { 2026: wealthTaxHu2026 },
  "wealth-tax": { 2026: wealthTaxEn2026 },
  adomatrix: { 2027: adomatrixHu2027 },
  "tax-matrix": { 2027: adomatrixEn2027 },
  "netto-ber": { 2027: netSalaryHu2027 },
  "net-salary": { 2027: netSalaryEn2027 },
  berteszt: { 2026: berteszt2026, 2027: berteszt2027 },
  "berteszt-en": { 2026: bertesztEn2026, 2027: bertesztEn2027 },
  jovedelemado: { 2026: jovedelemado2026, 2027: jovedelemado2027 },
  "jovedelemado-en": { 2026: jovedelemadoEn2026, 2027: jovedelemadoEn2027 },
  atalanyado: { 2026: atalanyado2026, 2027: atalanyado2027 },
  "atalanyado-en": { 2026: atalanyadoEn2026, 2027: atalanyadoEn2027 },
  "kata-atalanyado-osszehasonlito": {
    2026: { html: kata2026.htmlHu, script: kata2026.scriptHu },
    2027: { html: kata2027.htmlHu, script: kata2027.scriptHu },
  },
  "kata-flat-rate-tax-comparison": {
    2026: { html: kata2026.htmlEn, script: kata2026.scriptEn },
    2027: { html: kata2027.htmlEn, script: kata2027.scriptEn },
  },
} satisfies Record<string, Record<number, Version>>;

export type YearlyCalculatorKey = keyof typeof YEARLY_CALCULATORS;

/** Calendar year in Hungary — the tax year switches at Budapest midnight. */
export function hungarianYear(now: Date = new Date()): number {
  return Number(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Budapest", year: "numeric" }).format(now),
  );
}

/** Latest available version year not after the current year (oldest if all are in the future). */
export function pickVersionYear(available: number[], currentYear: number): number {
  const sorted = [...available].sort((a, b) => a - b);
  const usable = sorted.filter((y) => y <= currentYear);
  return usable.at(-1) ?? sorted[0] ?? currentYear;
}

export function activeCalculatorYear(key: YearlyCalculatorKey, now: Date = new Date()): number {
  return pickVersionYear(Object.keys(YEARLY_CALCULATORS[key]).map(Number), hungarianYear(now));
}

export function calculatorVersion(key: YearlyCalculatorKey, year: number): Version {
  const versions = YEARLY_CALCULATORS[key] as Record<number, Version>;
  const found =
    versions[year] ?? versions[pickVersionYear(Object.keys(versions).map(Number), year)];
  if (!found) throw new Error(`No calculator version for ${key}`);
  if (key === "kata-atalanyado-osszehasonlito" || key === "kata-flat-rate-tax-comparison") {
    return {
      html: found.html,
      // Sanitization removes inline handlers; restore them from the trusted script.
      script:
        found.script +
        `\n['status', 'qualification', 'costRatio', 'annualRevenue', 'corporateRevenue', 'maxSingleRevenue', 'oldKata', 'employerRevenue'].forEach(function(id) {
        var element = document.getElementById(id);
        if (element) { element.oninput = calculate; element.onchange = calculate; }
      });`,
    };
  }
  return found;
}

/**
 * An admin-uploaded override replaces the bundled version only if it was
 * uploaded in (or after) the active version's year, so last year's upload
 * never hides a newer bundled tax year.
 */
export function overrideApplies(updatedAt: string, activeYear: number): boolean {
  const t = new Date(updatedAt);
  return !Number.isNaN(t.getTime()) && hungarianYear(t) >= activeYear;
}

const ONES: Record<string, [string, string]> = {
  "1": ["es", "ben"],
  "2": ["es", "ben"],
  "3": ["as", "ban"],
  "4": ["es", "ben"],
  "5": ["ös", "ben"],
  "6": ["os", "ban"],
  "7": ["es", "ben"],
  "8": ["as", "ban"],
  "9": ["es", "ben"],
};
const TENS: Record<string, [string, string]> = {
  "1": ["es", "ben"],
  "2": ["as", "ban"],
  "3": ["as", "ban"],
  "4": ["es", "ben"],
  "5": ["es", "ben"],
  "6": ["as", "ban"],
  "7": ["es", "ben"],
  "8": ["as", "ban"],
  "9": ["es", "ben"],
  "0": ["as", "ban"],
};

/** Hungarian year with its vowel-harmony suffix: "2027-es" (adj) or "2027-ben" (in). */
export function huYear(year: number, form: "adj" | "in"): string {
  const s = String(year);
  const pair = (s.endsWith("0") ? TENS[s.charAt(s.length - 2)] : ONES[s.charAt(s.length - 1)]) ?? [
    "es",
    "ben",
  ];
  return `${year}-${pair[form === "adj" ? 0 : 1]}`;
}
