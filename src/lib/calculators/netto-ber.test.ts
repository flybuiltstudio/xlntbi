import { describe, expect, it } from "vitest";
import { runInNewContext } from "node:vm";
import { existsSync, readFileSync } from "node:fs";
import { activeCalculatorYear, calculatorVersion, huYear } from "@/lib/calculators/yearly";
import { STATIC_CALCULATORS } from "@/lib/calculators/order";
import engineSource from "./netto-ber/engine-2027.source.txt?raw";

type SalaryEngine = {
  calc: (options: { kids: number; kidsDis: number }, gross: number, year: number) => {
    net: number;
    g: number;
    cr: number;
    szja: number;
    tb: number;
  };
  grossFromNet: (options: { kids: number; kidsDis: number }, net: number, year: number) => number;
  household: (
    optionsA: { kids: number; kidsDis: number },
    grossA: number,
    optionsB: { kids: number; kidsDis: number },
    grossB: number,
    year: number,
  ) => { cur: { net: number; A: { net: number }; B: { net: number } } };
  calcReady: <T>(fn: () => T) => Promise<T>;
};

function loadEngine(): SalaryEngine {
  const context: { window: Record<string, unknown>; api?: SalaryEngine } = { window: {} };
  runInNewContext(`${engineSource}\nthis.api={calc,grossFromNet,household,calcReady:window.calcReady};`, context);
  if (!context.api) throw new Error("Salary engine did not load");
  return context.api;
}

describe("Net Salary 2027 calculation source", () => {
  const api = loadEngine();

  it("uses the source default minimum wages and returns the displayed default nets", async () => {
    await expect(api.calcReady(() => true)).resolves.toBe(true);
    const options = { kids: 0, kidsDis: 0 };
    expect(api.calc(options, 322800, 2026).net).toBe(214662);
    expect(api.calc(options, 347000, 2027).net).toBe(251575);
    expect(api.calc(options, 347000, 2027).cr).toBe(20820);
    // Under-25s in 2027: at most the tax on the July 2026 average earnings, 768 280 Ft.
    expect(api.calc({ ...options, u25: true } as typeof options, 800000, 2027).net).toBe(647242);
    expect(api.calc(options, 322800, 2026).tb).toBe(59718);
  });

  it("converts net salary back to the matching gross salary", () => {
    const options = { kids: 0, kidsDis: 0 };
    for (const year of [2026, 2027]) {
      for (const gross of [100000, 322800, 694000, 1000000, 2500000]) {
        const net = api.calc(options, gross, year).net;
        expect(api.grossFromNet(options, net, year)).toBeCloseTo(gross, 0);
      }
    }
  });

  it("keeps both partners' salaries in the household calculation", () => {
    const result = api.household({ kids: 2, kidsDis: 0 }, 500000, { kids: 0, kidsDis: 0 }, 700000, 2027);
    expect(result.cur.A.net).toBeGreaterThan(0);
    expect(result.cur.B.net).toBeGreaterThan(0);
    expect(result.cur.net).toBeCloseTo(result.cur.A.net + result.cur.B.net, 3);
  });
});

describe("Net Salary bilingual yearly integration", () => {
  it("keeps Net Salary first, Invoice Dates second and Wealth Tax last", () => {
    expect(STATIC_CALCULATORS[0]?.key).toBe("netto-ber");
    expect(STATIC_CALCULATORS[1]?.key).toBe("szamla-datumok");
    expect(STATIC_CALCULATORS.at(-1)?.key).toBe("vagyonado");
    expect(STATIC_CALCULATORS[0]?.huPath).toBe("/kalkulatorok/netto-ber");
    expect(STATIC_CALCULATORS[0]?.enPath).toBe("/en/calculators/net-salary");
  });

  it("registers the same 2027 version in both languages and selects it in Budapest", () => {
    expect(activeCalculatorYear("netto-ber", new Date("2027-01-01T00:00:00.000+02:00"))).toBe(2027);
    expect(activeCalculatorYear("net-salary", new Date("2027-01-01T00:00:00.000+02:00"))).toBe(2027);
    expect(huYear(activeCalculatorYear("netto-ber"), "in")).toBe("2027-ben");
    const hu = calculatorVersion("netto-ber", 2027);
    const en = calculatorVersion("net-salary", 2027);
    expect(hu.mount).toBeTypeOf("function");
    expect(en.mount).toBeTypeOf("function");
    expect(hu.html.match(/<h1\b/g)).toHaveLength(1);
    expect(en.html.match(/<h1\b/g)).toHaveLength(1);
    expect(en.html).toContain("How much will my pay change");
    expect(en.html).toContain("in 2027?");
  });

  it("states the final minimum wage and removes source branding and false company claims", () => {
    for (const key of ["netto-ber", "net-salary"] as const) {
      const version = calculatorVersion(key, 2027);
      const all = `${version.html}\n${version.script}`;
      expect(all).not.toMatch(/kárpáti|karpati|tax.?europe|ber27\.tax|HU23827112|XLNT BI Kft/i);
      expect(all).not.toContain('src="http');
      expect(all).not.toMatch(/api\/(stat|lead|ertesites)\.php|sendBeacon\(|fetch\(/);
      expect(all).toContain("/calculator-assets/netto-ber-2027/");
    }
    for (const key of ["netto-ber", "net-salary"] as const) {
      const version = calculatorVersion(key, 2027);
      expect(`${version.html}\n${version.script}`).not.toMatch(
        /még nem jelent meg|rendelet még nincs|\(tervezett\)|not yet been published|\(planned\)|no decree/i,
      );
    }
    expect(calculatorVersion("netto-ber", 2027).script).toContain("kormányrendeletben megállapítva");
    expect(calculatorVersion("net-salary", 2027).script).toContain("set by government decree");
    expect(calculatorVersion("net-salary", 2027).script).toContain("sole proprietor");
  });

  it("bundles every PDF and map dependency locally", () => {
    for (const name of ["jspdf.umd.min.js", "font-dejavu.js", "qrcode.min.js"]) {
      expect(existsSync(`public/calculator-assets/netto-ber-2027/${name}`)).toBe(true);
    }
    for (const name of ["megye", "jaras", "telep", "m26", "feor", "feortxt"]) {
      const path = `public/calculator-assets/netto-ber-2027/map/${name}.js`;
      expect(existsSync(path)).toBe(true);
      expect(readFileSync(path, "utf8")).toContain("window.__T");
    }
  });
});
