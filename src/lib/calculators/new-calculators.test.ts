import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { counterpartPath } from "../i18n/routes";
import { applyCalculatorOrder, STATIC_CALCULATORS, staticCalculatorId } from "./order";
import { activeCalculatorYear } from "./yearly";

const dir = "src/lib/calculators";
const part = (file: string, name: string): string => {
  const source = readFileSync(`${dir}/${file}`, "utf8");
  const begin = source.indexOf(`//#part:${name}`);
  if (begin < 0) throw new Error(`Missing part ${name} in ${file}`);
  const end = source.indexOf("//#part:", begin + 1);
  return source.slice(begin, end < 0 ? source.lastIndexOf("return dispose;") : end);
};

type CarEngine = {
  catYear: (p: { cls: string; kw: number; infl: number }, year: number) => number;
  headline: (p: Record<string, unknown>) => { advantage: number };
};
type CarVoice = { parse: (text: string) => Record<string, unknown> };
function car(lang: "hu" | "en"): { engine: CarEngine; voice: CarVoice } {
  const file = `cegauto/mount-${lang}-2027.js`;
  const scope: { FCCarEngine?: CarEngine; FCCarVoice?: CarVoice } = {};
  const bridge =
    lang === "en" ? readFileSync(`${dir}/${file}`, "utf8").split("//#part:ui")[0]?.split("\n{const hungarianParse")[1] : "";
  runInNewContext(
    `${part(file, "engine")};${part(file, "voice").split("\n{const hungarianParse")[0]};${bridge ? "{const hungarianParse" + bridge : ""}`,
    { window: scope, scope },
  );
  if (!scope.FCCarEngine || !scope.FCCarVoice) throw new Error("Company car engine missing");
  return { engine: scope.FCCarEngine, voice: scope.FCCarVoice };
}

describe("company car tax advantage calculator", () => {
  it.each(["hu", "en"] as const)("uses the 2027 monthly company car tax table in %s", (lang) => {
    const { engine } = car(lang);
    // Annex 3 to Act LXXX of 2026: 51–90 kW and 91–120 kW bands, newest environmental class.
    expect(engine.catYear({ cls: "2", kw: 90, infl: 0 }, 0)).toBe(20000 * 12);
    expect(engine.catYear({ cls: "2", kw: 100, infl: 0 }, 0)).toBe(25500 * 12);
    expect(engine.catYear({ cls: "0", kw: 300, infl: 0 }, 0)).toBe(204500 * 12);
    expect(engine.catYear({ cls: "ev", kw: 300, infl: 0 }, 0)).toBe(0);
  });
  it("gives identical results in both languages", () => {
    const hu = car("hu").engine;
    const en = car("en").engine;
    for (const mode of ["open", "closed", "cash", "rental", "buyer"])
      for (const base of ["div", "wage"])
        expect(en.headline({ mode, base }).advantage).toBe(hu.headline({ mode, base }).advantage);
    expect(Math.round(hu.headline({}).advantage / 1e4) / 100).toBe(26.37);
  });
  it("understands the same car described in Hungarian and English", () => {
    const expected = { mode: "closed", kw: 150, years: 5, mkt: 20e6, price: 50e6 };
    expect(
      car("hu").voice.parse("50 millió forintos autó, 150 kilowatt, öt évre zárt végű lízing, a végén 20 millió forintot ér"),
    ).toMatchObject(expected);
    expect(
      car("en").voice.parse("A 50 million forint car, 150 kilowatts, closed-end lease for five years, worth 20 million forints at the end"),
    ).toMatchObject(expected);
  });
});

type MatrixResult = { c: { get: (key: string) => unknown }; credit: number };
type Matrix = {
  fcCalc: (model: unknown, input: Record<string, unknown>, year: number) => MatrixResult;
  fcAnnualCredit: (normal: number, total: number, months: number, min: number) => number;
  FC_PARAMS: Record<number, { min: number; guaranteed: number }>;
  model: { values: Record<string, unknown> };
};
function matrix(lang: "hu" | "en"): Matrix {
  const file = `ber-matrix/mount-${lang}-2027.js`;
  const model = readFileSync(`${dir}/ber-matrix/model-2027.js`, "utf8").replace(/^export default /, "(") .replace(/;\s*$/, ")");
  return runInNewContext(
    `const FC_MODEL=${model};${part(file, "engine")};${part(file, "rules")};({fcCalc,fcAnnualCredit,FC_PARAMS,model:FC_MODEL})`,
  ) as Matrix;
}
const employee = (m: Matrix, wage: number) => ({
  B5: m.model.values["Q4"], B6: wage, B7: 0, B8: 0, B9: 0, B10: "Nem", B11: "Nem", B12: "Nem", B13: "Nem", B14: "Nem",
  B15: "Nem", B16: 40, B17: 0, B18: 0, B19: "", B20: 0, B21: 0, B22: 0, C23: 0, credit: "Igen", mother: "none",
  young: "Nem", sick: 0, alternating: 0, alternatingSick: 0, familyAmount: "", marriageShare: 5000, otherWage: 0,
  activityCredit: 0, wageMode: "auto", workMode: "auto",
});

describe("salary matrix", () => {
  it.each(["hu", "en"] as const)("pays the 2027 minimum wage net with the 6% wage tax credit in %s", (lang) => {
    const m = matrix(lang);
    expect(m.FC_PARAMS[2027]).toMatchObject({ min: 347000, guaranteed: 396000 });
    const result = m.fcCalc(m.model, employee(m, 347000), 2027);
    // 347 000 − 18.5% contribution − 15% tax + 6% credit.
    expect(result.credit).toBe(20820);
    expect(result.c.get("N27")).toBe(347000 - 64195 - 52050 + 20820);
  });
  it("phases the credit out at twice the minimum wage and keeps 2026 unchanged", () => {
    const m = matrix("hu");
    expect(m.fcCalc(m.model, employee(m, 694000), 2027).credit).toBe(0);
    expect(m.fcCalc(m.model, employee(m, 800000), 2027).c.get("N27")).toBe(532000);
    // Under-25s: the cap is the tax on the July 2026 average earnings (768 280 Ft): 120 000 − 115 242 tax remains.
    expect(m.fcCalc(m.model, { ...employee(m, 800000), young: "Igen" }, 2027).c.get("N27")).toBe(647242);
    // 2026 has no wage tax credit: 322 800 × (1 − 18.5% − 15%).
    expect(m.fcCalc(m.model, employee(m, 322800), 2026).c.get("N27")).toBe(214662);
    expect(m.fcAnnualCredit(4164000, 4164000, 12, 347000)).toBe(249840);
  });
  it("keeps the tax rules byte-identical in both languages", () => {
    expect(part("ber-matrix/mount-en-2027.js", "rules")).toBe(part("ber-matrix/mount-hu-2027.js", "rules"));
    expect(part("ber-matrix/mount-en-2027.js", "engine")).toBe(part("ber-matrix/mount-hu-2027.js", "engine"));
  });
});

describe("new calculators: branding, order, language pairs and yearly versions", () => {
  it("carries no source-site branding or draft wording", () => {
    for (const file of [
      "cegauto/mount-hu-2027.js", "cegauto/mount-en-2027.js", "cegauto/ssr-hu-2027.html", "cegauto/ssr-en-2027.html",
      "ber-matrix/mount-hu-2027.js", "ber-matrix/mount-en-2027.js", "ber-matrix/markup-hu-2027.html", "ber-matrix/markup-en-2027.html",
    ]) {
      const text = readFileSync(`${dir}/${file}`, "utf8");
      expect(text).not.toMatch(/fairconto/i);
      expect(text).not.toMatch(/törvényjavaslat|\(tervezet\)|draft/i);
    }
    for (const file of ["mount-hu-2027.js", "mount-en-2027.js", "markup-hu-2027.html", "markup-en-2027.html"]) {
      // The 2027 minimum wage is final: no "expected" or "decree not yet published" wording.
      expect(readFileSync(`${dir}/ber-matrix/${file}`, "utf8")).not.toMatch(
        /várhatóan|v\\u00E1rhat\\u00F3an|még nem jelent meg|megjelenéséig|expected to be|not yet been published/i,
      );
    }
    const hu = readFileSync(`${dir}/ber-matrix/markup-hu-2027.html`, "utf8");
    expect(hu).toContain("kihirdetett, végleges jogszabályokon");
    expect(hu.match(/LXXVII\./g)).toHaveLength(1);
    expect(hu).toContain("<summary>Jogi nyilatkozat</summary>");
    expect(readFileSync(`${dir}/ber-matrix/markup-en-2027.html`, "utf8")).toContain("<summary>Disclaimer</summary>");
  });
  it("lists the calculators in the owner's order", () => {
    expect(STATIC_CALCULATORS.map((c) => c.key)).toEqual([
      "netto-ber", "szamla-datumok", "ber-matrix", "adomatrix", "berteszt", "jovedelemado",
      "kata-atalanyado-osszehasonlito", "atalanyado", "cegauto-adoelony", "vagyonado",
    ]);
    const items = STATIC_CALCULATORS.map((c) => ({ id: staticCalculatorId(c.key) }));
    expect(applyCalculatorOrder(items, []).map((item) => item.id)).toEqual(items.map((item) => item.id));
  });
  it("switches language in both directions", () => {
    expect(counterpartPath("/kalkulatorok/cegauto-adoelony", "en")).toBe("/en/calculators/company-car-tax-advantage");
    expect(counterpartPath("/en/calculators/company-car-tax-advantage", "hu")).toBe("/kalkulatorok/cegauto-adoelony");
    expect(counterpartPath("/kalkulatorok/ber-matrix", "en")).toBe("/en/calculators/salary-matrix");
    expect(counterpartPath("/en/calculators/salary-matrix", "hu")).toBe("/kalkulatorok/ber-matrix");
  });
  it.each(["cegauto-adoelony", "company-car-tax-advantage", "ber-matrix", "salary-matrix"] as const)(
    "keeps %s on its latest prepared tax year",
    (key) => {
      expect(activeCalculatorYear(key, new Date("2026-12-18T00:00:00Z"))).toBe(2027);
      expect(activeCalculatorYear(key, new Date("2028-06-01T00:00:00Z"))).toBe(2027);
    },
  );
});
