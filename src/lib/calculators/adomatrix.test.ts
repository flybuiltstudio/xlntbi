import { describe, expect, it } from "vitest";
import { runInNewContext } from "node:vm";
import source from "./adomatrix/engine-2027.source.txt?raw";
import scriptHu from "./adomatrix/script-hu-2027.txt?raw";
import scriptEn from "./adomatrix/script-en-2027.txt?raw";
import { activeCalculatorYear, pickVersionYear, calculatorVersion, hungarianYear } from "./yearly";

type Input = Record<string, number | string | boolean | number[]>;
type Row = {
  kind: string;
  name: string;
  tax: number;
  net: number;
  eligible: boolean;
  act: number;
  t: Record<string, number>;
  quarters?: { base: number; rev: number; due: string }[];
};
type Engine = {
  calculate: (input: Input) => Row[];
  taxCredit: (wage: number, months?: number) => number;
};
type Voice = {
  parse: (text: string) => Record<string, unknown>;
  resolve: (
    parsed: Record<string, unknown>,
    state: Record<string, number>,
  ) => Record<string, unknown>;
};
function standalone(script: string) {
  const host = { querySelectorAll: () => [] };
  const win = {} as { XLNTMatrixEngine: Engine; XLNTMatrixVoice: Voice };
  runInNewContext(script, {
    window: win,
    document: { currentScript: { parentElement: host }, querySelectorAll: () => [] },
    globalThis: win,
  });
  return win;
}
function original() {
  const module = { exports: {} as Engine };
  runInNewContext(source, { module });
  return module.exports;
}
const defaults: Input = {
  revenue: 12000000,
  b2bAmount: 12000000,
  status: "main",
  profession: "ev",
  minimum: 347000,
  discPit: 0,
  discSocial: 0,
  other: 0,
  costFree: 100000,
  costVat: 127000,
  vat: "exempt",
  ratio: 45,
  start: 1,
  salary: 347000,
  member: "tarsas",
  pensioner: 0,
  ekhoOk: "no",
  feeKata: 60000,
  feeAtalany: 120000,
  feeEv: 180000,
  feeKft: 360000,
  feeEkho: 60000,
  hipa: 2,
  hipamode: "simple",
  hipaded: 0,
  largest: 0,
  excluded: false,
};
const values = (rows: Row[]) =>
  rows.map(({ kind, tax, net, eligible, act, t, quarters }) => ({
    kind,
    tax,
    net,
    eligible,
    act,
    t,
    quarters: quarters?.map(({ base, rev }) => ({ base, rev })),
  }));

describe("XLNT Tax Matrix source-equivalent rules", () => {
  it.each(["main", "side", "disabled", "retired"])(
    "matches the supplied source in both languages for %s",
    (status) => {
      for (const revenue of [0, 12000000, 22000000, 50000000]) {
        const input = { ...defaults, status, revenue, b2bAmount: revenue / 2 };
        const expected = values(original().calculate(input));
        expect(values(standalone(scriptHu).XLNTMatrixEngine.calculate(input))).toEqual(expected);
        expect(values(standalone(scriptEn).XLNTMatrixEngine.calculate(input))).toEqual(expected);
      }
    },
  );
  it("keeps monthly aggregation and active months identical across languages", () => {
    const input = {
      ...defaults,
      start: 7,
      revenue: 12000000,
      months: [0, 0, 0, 0, 0, 0, 1000000, 1000000, 2000000, 2000000, 3000000, 3000000],
      discPit: 100000,
      discSocial: 50000,
    };
    expect(values(standalone(scriptEn).XLNTMatrixEngine.calculate(input))).toEqual(
      values(original().calculate(input)),
    );
    expect(
      standalone(scriptHu)
        .XLNTMatrixEngine.calculate(input)
        .every((row) => row.act === 6),
    ).toBe(true);
  });
  it.each(["adomatrix", "tax-matrix"] as const)(
    "registers %s as 2027 and never relabels missing future rules",
    (key) => {
      expect(activeCalculatorYear(key, new Date("2026-12-13T20:00:00Z"))).toBe(2027);
      expect(activeCalculatorYear(key, new Date("2027-12-31T23:00:00Z"))).toBe(2027);
      expect(calculatorVersion(key, 2028).html).toContain("2027");
    },
  );
  it("selects prepared versions at Budapest midnight, not by changing their formulas", () => {
    const years = [2027, 2028];
    expect(pickVersionYear(years, 2027)).toBe(2027);
    expect(pickVersionYear(years, 2028)).toBe(2028);
    expect(pickVersionYear(years,hungarianYear(new Date("2027-12-31T22:59:59Z")))).toBe(2027);
    expect(pickVersionYear(years,hungarianYear(new Date("2027-12-31T23:00:00Z")))).toBe(2028);
    expect(activeCalculatorYear("adomatrix", new Date("2027-12-31T22:59:59Z"))).toBe(2027);
  });
  it("recognises the advertised English input without changing amounts", () => {
    const voice = standalone(scriptEn).XLNTMatrixVoice;
    const parsed = voice.parse(
      "Annual revenue 15 million, 10 million from businesses, full-time, starting in July, monthly drawings 400 thousand, no costs.",
    );
    const result = voice.resolve(parsed, { revenue: 12000000, b2bAmount: 12000000, start: 1 });
    expect(result["revenue"]).toBe(15000000);
    expect(result["b2bAmount"]).toBe(10000000);
    expect(result["status"]).toBe("main");
    expect(result["start"]).toBe(7);
    expect(result["salary"]).toBe(400000);
    expect(result["noCost"]).toBe(true);
  });
  it("recognises Hungarian input unchanged", () => {
    const result = standalone(scriptHu).XLNTMatrixVoice.parse(
      "Évi 15 millió bevétel, ebből 10 millió cégeknek, főállású vagyok, júliusban kezdek, havi 400 ezer kivét, költségek nélkül.",
    );
    expect(result["revenue"]).toBe(15000000);
    expect(result["start"]).toBe(7);
    expect(result["salary"]).toBe(400000);
  });
});
