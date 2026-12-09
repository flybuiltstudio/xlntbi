import { describe, expect, it } from "vitest";
import {
  activeCalculatorYear,
  calculatorVersion,
  huYear,
  overrideApplies,
  pickVersionYear,
} from "./yearly";

describe("tax-year calculator versions", () => {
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
