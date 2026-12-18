import { describe, expect, it } from "vitest";
import { runInNewContext } from "node:vm";
import { readFileSync } from "node:fs";
import { calculatorVersion } from "./yearly";

// Expected amounts follow Kevta §§ 5, 7–8, 28–29 (Gazette 183/2026)
// and the NAV 2026 information booklets 99/100. Exercise the shipped scripts.
const keys = ["kata-atalanyado-osszehasonlito", "kata-flat-rate-tax-comparison"] as const;
function calculate(key: typeof keys[number], year: number, input: Record<string, string | boolean>) {
  const elements: Record<string, { value: string; checked: boolean; innerText: string; innerHTML: string; classList: { add(): void; remove(): void } }> = {};
  const getElementById = (id: string) => elements[id] ?? (elements[id] = {
    value: "0", checked: false, innerText: "", innerHTML: "", classList: { add() {}, remove() {} },
  });
  for (const [id, value] of Object.entries({ status: "full", qualification: "min", costRatio: "45", annualRevenue: "12000000", ...input })) {
    if (typeof value === "boolean") getElementById(id).checked = value;
    else getElementById(id).value = value;
  }
  runInNewContext(calculatorVersion(key, year).script, { document: { getElementById } });
  return (id: string) => getElementById(id).innerText;
}
const amount = (text: string) => Number(text.replace(/[^\d]/g, ""));

describe.each(keys)("enacted KATA / flat-rate rules: %s", (key) => {
  it("keeps 2026 at 50,000 monthly and 40% above 18 million", () => {
    const result = calculate(key, 2026, { annualRevenue: "19000000" });
    expect(amount(result("kataTetes"))).toBe(600000);
    expect(amount(result("kata40"))).toBe(400000);
  });
  it("uses the 2027 fixed taxes for all four statuses", () => {
    for (const status of ["full", "side", "student", "retired"]) {
      expect(amount(calculate(key, 2027, { status })("kataTetes"))).toBe(status === "full" ? 1200000 : 600000);
    }
  });
  it("does not double-tax payer revenue above the 22 million limit", () => {
    const result = calculate(key, 2027, { annualRevenue: "30000000", corporateRevenue: "20000000" });
    // 10M private + 12M payer within the cap; 8M excess pays only 40%.
    expect(amount(result("kata15"))).toBe(1800000);
    expect(amount(result("kataCredit"))).toBe(1200000);
    expect(amount(result("kata40"))).toBe(3200000);
    expect(amount(result("kataTotal"))).toBe(5000000);
  });
  it("keeps old KATA at 75,000 monthly even above the 18 million limit", () => {
    const result = calculate(key, 2027, { oldKata: true, annualRevenue: "19000000" });
    expect(amount(result("kataTetes"))).toBe(900000);
    expect(amount(result("kata40"))).toBe(400000);
    expect(amount(result("kataTotal"))).toBe(1300000);
  });
  it("rejects old KATA for a side business and for payer revenue", () => {
    expect(calculate(key, 2027, { oldKata: true, status: "side" })("kataTotal")).toBe("–");
    expect(calculate(key, 2027, { oldKata: true, corporateRevenue: "1" })("kataTotal")).toBe("–");
  });
  it("enforces the inclusive 50% related-payer boundary", () => {
    expect(calculate(key, 2027, { corporateRevenue: "6000000", maxSingleRevenue: "5999999" })("kataTotal")).not.toBe("–");
    expect(calculate(key, 2027, { corporateRevenue: "6000000", maxSingleRevenue: "6000000" })("kataTotal")).toBe("–");
  });
  it("rejects current / recent employer revenue", () => {
    expect(calculate(key, 2027, { employerRevenue: true })("kataTotal")).toBe("–");
  });
  it("uses 45% costs, half the annual minimum wage exemption, and 100% contribution minima", () => {
    for (const [year, expectedIncome, expectedTb, expectedSzocho] of [
      [2026, 4663200, 862692, 606216], [2027, 4518000, 835830, 587340],
    ] as const) {
      const result = calculate(key, year, {});
      expect(amount(result("atalanyIncome"))).toBe(expectedIncome);
      expect(amount(result("atalanyTB"))).toBe(expectedTb);
      expect(amount(result("atalanySzocho"))).toBe(expectedSzocho);
      const minimum = calculate(key, year, { annualRevenue: "1000000", qualification: "gar" });
      expect(amount(minimum("atalanyTB"))).toBe(year === 2026 ? 828504 : 879120);
      expect(amount(minimum("atalanySzocho"))).toBe(year === 2026 ? 582192 : 617760);
    }
  });
  it("enforces the 10x / 50x annual minimum wage revenue limits", () => {
    for (const [year, wage] of [[2026, 322800], [2027, 347000]] as const) {
      for (const [costRatio, multiple] of [["45", 10], ["90", 50]] as const) {
        const cap = wage * 12 * multiple;
        expect(calculate(key, year, { costRatio, annualRevenue: String(cap) })("atalanyTotal")).not.toBe("–");
        expect(calculate(key, year, { costRatio, annualRevenue: String(cap + 1) })("atalanyTotal")).toBe("–");
      }
    }
  });
});

it("applies the same supplementary-tax cap in both income-tax comparison languages", () => {
  for (const file of ["jovedelemado-2027.ts", "jovedelemado-en-2027.ts"]) {
    const source = readFileSync(`src/lib/calculators/${file}`, "utf8");
    const encoded = source.match(/export const script = ("(?:[^"\\]|\\.)*")/u)?.[1];
    if (!encoded) throw new Error("Missing shipped script");
    const script = JSON.parse(encoded) as string;
    const start = script.indexOf("function compute(inp)");
    const end = script.indexOf("var ORDER=");
    const result = runInNewContext(script.slice(start, end) + "; compute({revenue:30000000,cegRevenue:20000000,c12:0,c14:0,atalanyRatio:0.45,csakMaganszemely:true})") as Record<string, { tax: number }>;
    // 5M KATA + 600,000 HIPA (normal 2% at 30M).
    expect(result["KATA"]?.tax).toBe(5600000);
  }
});