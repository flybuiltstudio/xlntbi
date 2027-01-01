import { describe, expect, it } from "vitest";
import { runInNewContext } from "node:vm";
import {
  activeCalculatorYear,
  calculatorVersion,
  huYear,
  overrideApplies,
  pickVersionYear,
} from "./yearly";

describe("tax-year calculator versions", () => {
  const revisedKeys = ["atalanyado", "atalanyado-en", "kata-atalanyado-osszehasonlito", "kata-flat-rate-tax-comparison"] as const;
  it.each(revisedKeys)("keeps %s on 2026 until the last second of December", (key) => {
    expect(activeCalculatorYear(key, new Date("2026-12-31T22:59:59Z"))).toBe(2026);
    expect(activeCalculatorYear(key, new Date("2026-12-31T23:00:00Z"))).toBe(2027);
    expect(activeCalculatorYear(key, new Date("2028-01-01T00:00:00Z"))).toBe(2027);
  });
  it.each(["atalanyado", "atalanyado-en"] as const)("calculates %s with its selected year's wage and exemption", (key) => {
    for (const [year, wage, exemption] of [[2026, 322800, 1936800], [2027, 347000, 2082000]]) {
      if (year === undefined || wage === undefined || exemption === undefined) throw new Error("Missing test case");
      const source = calculatorVersion(key, year).script.split("(function(){")[0];
      if (!source) throw new Error("Missing calculation script");
      const result = runInNewContext(source + "; apCompute({revenueM:100000,khRatio:0.45,fo:true,szakkepzett:false,hipaRate:2,hipaMod:'savos'})") as { minBaseY: number; mentes: number; szocho: number };
      expect(result.minBaseY).toBe(wage * 12);
      expect(result.mentes).toBe(660000);
      expect(result.szocho).toBe(Math.round(wage * 12 * 0.13));
      expect(source).toContain(`MENTES:${exemption}`);
    }
  });
  it.each(["berteszt", "berteszt-en"] as const)("applies the 2027 tax credit system in %s", (key) => {
    const source = calculatorVersion(key, 2027).script.split("(function(){")[0];
    if (!source) throw new Error("Missing calculation script");
    type Result = { netto: number; szja: number; tbJarulekNetto: number; csaladiJarulekKedv: number; kedvezmenyek: Record<string, number> };
    const run = (input: Record<string, unknown>) =>
      runInNewContext(`${source}; bvCompute(${JSON.stringify({ jogviszonyIndex: 0, eltartott: 0, kedvezmenyezett: 0, anya: "nincs", ...input })})`) as Result;
    // Szja tv. 33. §: 6% of the wage up to the minimum wage.
    expect(run({ gross: 347000 })).toMatchObject({ netto: 251575, szja: 31230 });
    expect(run({ gross: 396000 }).netto).toBe(281220);
    expect(run({ gross: 694000 }).kedvezmenyek["jovairas"]).toBe(0);
    expect(run({ gross: 347000, jovairas: false }).netto).toBe(230755);
    // Family allowance 2 × 40 000 Ft: the part not covered by the tax reduces the contribution.
    const family = run({ gross: 500000, eltartott: 2, kedvezmenyezett: 2 });
    expect(family.kedvezmenyek["jovairas"]).toBe(11640);
    expect(family).toMatchObject({ szja: 0, csaladiJarulekKedv: 16640, tbJarulekNetto: 75860, netto: 424140 });
    // Chronically ill dependent: +20 000 Ft.
    expect(run({ gross: 1000000, eltartott: 1, kedvezmenyezett: 1, beteg: 1 }).szja).toBe(150000 - 40000);
    // Under-25s: at most the tax on 768 280 Ft.
    expect(run({ gross: 800000, fiatal25: true })).toMatchObject({ szja: 4758, netto: 647242 });
    // Mothers: up to 1 000 000 Ft income per month, for every type.
    for (const anya of ["netak", "ketgy", "harmincalatt"]) expect(run({ gross: 1200000, anya }).szja).toBe(30000);
    expect(run({ gross: 1000000, szemelyi: true }).szja).toBe(150000 - 17400);
    expect(run({ gross: 1000000, elsoHazas: true }).szja).toBe(150000 - 5000);
    // Contractor: work income but not a wage, so no wage tax credit; rent is not work income at all.
    expect(run({ gross: 347000, jogviszonyIndex: 19, szemelyi: true }).szja).toBe(52050 - 17400);
    expect(run({ gross: 347000, jogviszonyIndex: 28, szemelyi: true, fiatal25: true }).szja).toBe(52050);
  });
  it.each(["kata-atalanyado-osszehasonlito", "kata-flat-rate-tax-comparison"] as const)("uses 2026 KATA eligibility and fixed tax for %s", (key) => {
    const elements: Record<string, { value: string; checked: boolean; innerText: string; innerHTML: string; classList: { add: () => void; remove: () => void } }> = {};
    const getElementById = (id: string) => elements[id] ?? (elements[id] = { value: "0", checked: false, innerText: "", innerHTML: "", classList: { add() {}, remove() {} } });
    getElementById("status").value = "full";
    getElementById("qualification").value = "min";
    getElementById("costRatio").value = "45";
    getElementById("annualRevenue").value = "12000000";
    const context = { document: { getElementById } };
    const script = calculatorVersion(key, 2026).script;
    runInNewContext(script, context);
    expect(getElementById("kataTetes").innerText.replace(/[^0-9]/g, "")).toBe("600000");
    getElementById("annualRevenue").value = "19000000";
    runInNewContext(script, context);
    expect(getElementById("kata40").innerText.replace(/[^0-9]/g, "")).toBe("400000");
    getElementById("status").value = "side";
    runInNewContext("document.getElementById('status').onchange()", context);
    expect(getElementById("kataTotal").innerText).toBe("–");
    getElementById("status").value = "full";
    getElementById("corporateRevenue").value = "1";
    runInNewContext("document.getElementById('corporateRevenue').oninput()", context);
    expect(getElementById("kataTotal").innerText).toBe("–");
  });
  it("runs the 2026 rules until 31 Dec 2026 23:59 Budapest time", () => {
    expect(activeCalculatorYear("berteszt", new Date("2026-12-31T22:59:00Z"))).toBe(2026);
    expect(activeCalculatorYear("jovedelemado-en", new Date("2026-12-31T22:59:00Z"))).toBe(2026);
  });
  it("switches to the 2027 rules at Budapest midnight on 1 Jan 2027", () => {
    expect(activeCalculatorYear("berteszt", new Date("2026-12-31T23:00:00Z"))).toBe(2027);
    expect(activeCalculatorYear("jovedelemado", new Date("2026-12-31T23:00:00Z"))).toBe(2027);
  });
  it("keeps the latest version when the new year's version is missing", () => {
    expect(activeCalculatorYear("berteszt", new Date("2028-03-01T12:00:00Z"))).toBe(2027);
    expect(pickVersionYear([2026, 2027], 2030)).toBe(2027);
  });
  it("serves the 2027 numbers in the 2027 version", () => {
    expect(calculatorVersion("berteszt", 2027).script).toContain("MB: 347000, GBM: 396000");
    expect(calculatorVersion("berteszt", 2026).script).toContain("MB: 322800");
    expect(calculatorVersion("jovedelemado", 2027).script).toContain("KATA_LIMIT=22000000");
    expect(calculatorVersion("berteszt-en", 2027).html).toContain("2027");
  });
  it("ignores an admin upload from an earlier tax year", () => {
    expect(overrideApplies("2026-12-15T10:00:00Z", 2027)).toBe(false);
    expect(overrideApplies("2027-01-02T10:00:00Z", 2027)).toBe(true);
  });
  it("adds the correct Hungarian suffix to the year", () => {
    expect(huYear(2026, "adj")).toBe("2026-os");
    expect(huYear(2026, "in")).toBe("2026-ban");
    expect(huYear(2027, "adj")).toBe("2027-es");
    expect(huYear(2027, "in")).toBe("2027-ben");
    expect(huYear(2028, "adj")).toBe("2028-as");
    expect(huYear(2030, "in")).toBe("2030-ban");
  });
});
