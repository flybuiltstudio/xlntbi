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
